<?php

namespace App\Services\Recipe;

use App\Models\Inventory\InventoryBatch;
use App\Models\Inventory\InventoryTransaction;
use App\Models\Recipe\Recipe;
use App\Models\Recipe\RecipeIngredient;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class RecipeService extends BaseService
{
    protected array $searchable = ['name'];

    protected array $filterable = ['menu_item_id', 'is_active'];

    protected string $defaultSort = 'name';

    protected string $defaultDirection = 'asc';

    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return Recipe::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

        if (!empty($filters['search'])) {
            $search = $filters['search'];

            $query->where(function (Builder $q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhereHas('menuItem', function (Builder $subQ) use ($search) {
                      $subQ->where('name', 'like', "%{$search}%");
                  });
            });
        }

        if (isset($filters['menu_item_id']) && $filters['menu_item_id'] !== '') {
            $query->where('menu_item_id', $filters['menu_item_id']);
        }

        if (isset($filters['is_active']) && $filters['is_active'] !== '') {
            $isActive = filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN);

            $query->where('is_active', $isActive);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function createRecipe(array $data): Recipe
    {
        return DB::transaction(function () use ($data) {
            $recipe = Recipe::create([
                'menu_item_id'     => $data['menu_item_id'],
                'name'             => $data['name'],
                'instructions'     => $data['instructions'] ?? null,
                'yield_quantity'   => $data['yield_quantity'] ?? 1,
                'yield_unit_id'    => $data['yield_unit_id'] ?? null,
                'total_cost'       => 0,
                'cost_per_portion' => 0,
                'is_active'        => $data['is_active'] ?? true,
                'created_by'       => Auth::id(),
            ]);

            foreach ($data['ingredients'] ?? [] as $ingredientData) {
                $quantity       = (float) $ingredientData['quantity'];
                $unitCost       = (float) ($ingredientData['unit_cost'] ?? 0);
                $wastagePercent = (float) ($ingredientData['wastage_percent'] ?? 0);

                $effectiveQuantity = $quantity * (1 + ($wastagePercent / 100));
                $totalCost         = round($effectiveQuantity * $unitCost, 2);

                RecipeIngredient::create([
                    'recipe_id'       => $recipe->id,
                    'item_id'         => $ingredientData['item_id'],
                    'quantity'        => $quantity,
                    'unit_id'         => $ingredientData['unit_id'] ?? null,
                    'unit_cost'       => $unitCost,
                    'total_cost'      => $totalCost,
                    'wastage_percent' => $wastagePercent,
                    'notes'           => $ingredientData['notes'] ?? null,
                ]);
            }

            $this->recalculateCost($recipe);

            return $recipe->fresh([
                'ingredients.item',
                'ingredients.unit',
                'menuItem',
                'yieldUnit',
                'creator',
            ]);
        });
    }

    public function updateRecipe(Recipe $recipe, array $data): Recipe
    {
        return DB::transaction(function () use ($recipe, $data) {
            $recipe->update([
                'name'           => $data['name'],
                'instructions'   => $data['instructions'] ?? null,
                'yield_quantity' => $data['yield_quantity'] ?? 1,
                'yield_unit_id'  => $data['yield_unit_id'] ?? null,
                'is_active'      => $data['is_active'] ?? true,
            ]);

            $recipe->ingredients()->delete();

            foreach ($data['ingredients'] ?? [] as $ingredientData) {
                $quantity       = (float) $ingredientData['quantity'];
                $unitCost       = (float) ($ingredientData['unit_cost'] ?? 0);
                $wastagePercent = (float) ($ingredientData['wastage_percent'] ?? 0);

                $effectiveQuantity = $quantity * (1 + ($wastagePercent / 100));
                $totalCost         = round($effectiveQuantity * $unitCost, 2);

                RecipeIngredient::create([
                    'recipe_id'       => $recipe->id,
                    'item_id'         => $ingredientData['item_id'],
                    'quantity'        => $quantity,
                    'unit_id'         => $ingredientData['unit_id'] ?? null,
                    'unit_cost'       => $unitCost,
                    'total_cost'      => $totalCost,
                    'wastage_percent' => $wastagePercent,
                    'notes'           => $ingredientData['notes'] ?? null,
                ]);
            }

            $this->recalculateCost($recipe);

            return $recipe->fresh([
                'ingredients.item',
                'ingredients.unit',
                'menuItem',
                'yieldUnit',
                'creator',
            ]);
        });
    }

    public function recalculateCost(Recipe $recipe): Recipe
    {
        $totalCost     = (float) $recipe->ingredients()->sum('total_cost');
        $yieldQuantity = max(1, (float) $recipe->yield_quantity);
        $costPerPortion = round($totalCost / $yieldQuantity, 2);

        $recipe->update([
            'total_cost'       => $totalCost,
            'cost_per_portion' => $costPerPortion,
        ]);

        return $recipe->fresh();
    }

    public function deductStockForOrder(Recipe $recipe, float $orderQuantity, int $storeId): void
    {
        DB::transaction(function () use ($recipe, $orderQuantity, $storeId) {
            foreach ($recipe->ingredients as $ingredient) {
                $requiredQty = (float) $ingredient->quantity * $orderQuantity;

                $batch = InventoryBatch::where('item_id', $ingredient->item_id)
                    ->where('store_id', $storeId)
                    ->where('quantity', '>=', $requiredQty)
                    ->orderBy('expiry_date', 'asc')
                    ->first();

                if (!$batch) {
                    $itemName = $ingredient->item?->name ?? 'Unknown item';

                    throw new \RuntimeException(
                        "Insufficient stock for '{$itemName}' in store."
                    );
                }

                $batch->quantity = (float) $batch->quantity - $requiredQty;
                $batch->save();

                InventoryTransaction::create([
                    'transaction_no'   => 'TXN-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                    'branch_id'        => $batch->store->branch_id,
                    'store_id'         => $storeId,
                    'item_id'          => $ingredient->item_id,
                    'type'             => 'recipe_deduction',
                    'quantity'         => $requiredQty,
                    'unit_cost'        => (float) $batch->unit_cost,
                    'total_cost'       => round($requiredQty * (float) $batch->unit_cost, 2),
                    'reference_type'   => Recipe::class,
                    'reference_id'     => $recipe->id,
                    'transaction_date' => now(),
                    'remarks'          => "Recipe deduction: {$recipe->name} x {$orderQuantity}",
                    'created_by'       => Auth::id(),
                ]);
            }
        });
    }
}