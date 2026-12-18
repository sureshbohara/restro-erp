<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Menu\MenuItem;
use App\Models\Inventory\Item;
use App\Models\Recipe\Recipe;
use App\Models\Recipe\RecipeIngredient;
use App\Models\Master\Unit;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RecipeSeeder extends Seeder
{
    public function run(): void
    {
     
        $mainBranch = Branch::where('code', 'MAIN')->first();

        if (!$mainBranch) {
            $this->command->error(
                'Main Branch bhetena! Kripaya pahila BranchSeeder run garnuhos.'
            );

            return;
        }

        $this->seedForBranch($mainBranch);

        $this->command->info(
            'Recipes ra Ingredients Main Branch ma successfully seeded!'
        );
    }

    private function seedForBranch(Branch $branch): void
    {
        $branchId = $branch->id;

        // =====================================================
        // UNITS
        // =====================================================

        $gram = Unit::where('name', 'Gram')
            ->orWhere('symbol', 'g')
            ->first();

        $pcs = Unit::where('name', 'Pieces')
            ->orWhere('symbol', 'pcs')
            ->first();

        if (!$gram) {
            $this->command->warn(
                'Gram unit bhetena. Gram-based ingredients skip huna sakchhan.'
            );
        }

        if (!$pcs) {
            $this->command->warn(
                'Pieces unit bhetena. Pieces-based ingredients skip huna sakchhan.'
            );
        }

        // =====================================================
        // RECIPES DATA
        // =====================================================

        $recipes = [

            // -------------------------------------------------
            // BUFF MOMO
            // -------------------------------------------------

            [
                'menu_sku' => 'MOMO-BUFF-01',
                'recipe_name' => 'Buff Momo (Steam) - Full Plate',
                'yield_qty' => 1,
                'yield_unit' => null,
                'instructions' => 'Prepare buff filling, wrap in momo dough and steam until fully cooked.',
                'ingredients' => [
                    'RAW-MEAT-01' => [
                        'qty' => 200,
                        'unit' => $gram,
                        'cost' => 180.00,
                    ],
                    'RAW-GRN-01' => [
                        'qty' => 150,
                        'unit' => $gram,
                        'cost' => 12.00,
                    ],
                    'RAW-VEG-01' => [
                        'qty' => 50,
                        'unit' => $gram,
                        'cost' => 3.00,
                    ],
                    'RAW-OTH-02' => [
                        'qty' => 10,
                        'unit' => $gram,
                        'cost' => 5.00,
                    ],
                ],
            ],

            // -------------------------------------------------
            // CHICKEN MOMO
            // -------------------------------------------------

            [
                'menu_sku' => 'MOMO-CHK-02',
                'recipe_name' => 'Chicken Momo (Steam) - Full Plate',
                'yield_qty' => 1,
                'yield_unit' => null,
                'instructions' => 'Prepare minced chicken filling, wrap with dough and steam until cooked.',
                'ingredients' => [
                    'RAW-MEAT-02' => [
                        'qty' => 200,
                        'unit' => $gram,
                        'cost' => 90.00,
                    ],
                    'RAW-GRN-01' => [
                        'qty' => 150,
                        'unit' => $gram,
                        'cost' => 12.00,
                    ],
                    'RAW-VEG-01' => [
                        'qty' => 50,
                        'unit' => $gram,
                        'cost' => 3.00,
                    ],
                    'RAW-OTH-02' => [
                        'qty' => 10,
                        'unit' => $gram,
                        'cost' => 5.00,
                    ],
                ],
            ],

            // -------------------------------------------------
            // VEG MOMO
            // -------------------------------------------------

            [
                'menu_sku' => 'MOMO-VEG-03',
                'recipe_name' => 'Veg Momo (Steam) - Full Plate',
                'yield_qty' => 1,
                'yield_unit' => null,
                'instructions' => 'Prepare vegetable filling, wrap in momo dough and steam until cooked.',
                'ingredients' => [
                    'RAW-GRN-01' => [
                        'qty' => 200,
                        'unit' => $gram,
                        'cost' => 16.00,
                    ],
                    'RAW-VEG-01' => [
                        'qty' => 100,
                        'unit' => $gram,
                        'cost' => 6.00,
                    ],
                    'RAW-VEG-02' => [
                        'qty' => 50,
                        'unit' => $gram,
                        'cost' => 4.00,
                    ],
                    'RAW-OTH-02' => [
                        'qty' => 10,
                        'unit' => $gram,
                        'cost' => 5.00,
                    ],
                ],
            ],

            // -------------------------------------------------
            // CHICKEN SEKUWA
            // -------------------------------------------------

            [
                'menu_sku' => 'SNK-SEK-01',
                'recipe_name' => 'Chicken Sekuwa',
                'yield_qty' => 1,
                'yield_unit' => null,
                'instructions' => 'Marinate chicken with oil and spices. Grill until properly cooked.',
                'ingredients' => [
                    'RAW-MEAT-02' => [
                        'qty' => 250,
                        'unit' => $gram,
                        'cost' => 112.50,
                    ],
                    'RAW-OTH-01' => [
                        'qty' => 20,
                        'unit' => $gram,
                        'cost' => 4.40,
                    ],
                    'RAW-OTH-02' => [
                        'qty' => 15,
                        'unit' => $gram,
                        'cost' => 7.50,
                    ],
                ],
            ],

            // -------------------------------------------------
            // COCA COLA
            // -------------------------------------------------

            [
                'menu_sku' => 'BEV-COKE-01',
                'recipe_name' => 'Coca Cola (Selling)',
                'yield_qty' => 1,
                'yield_unit' => $pcs,
                'instructions' => 'Serve one chilled bottle of Coca Cola.',
                'ingredients' => [
                    'RAW-BEV-01' => [
                        'qty' => 1,
                        'unit' => $pcs,
                        'cost' => 35.00,
                    ],
                ],
            ],

            // -------------------------------------------------
            // PAPAD
            // -------------------------------------------------

            [
                'menu_sku' => 'SNK-PAP-01',
                'recipe_name' => 'Papad',
                'yield_qty' => 1,
                'yield_unit' => $pcs,
                'instructions' => 'Fry or roast one packet of papad and serve.',
                'ingredients' => [
                    'RAW-OTH-03' => [
                        'qty' => 1,
                        'unit' => $pcs,
                        'cost' => 20.00,
                    ],
                ],
            ],
        ];

     

        $recipeCount = 0;
        $ingredientCount = 0;

        foreach ($recipes as $data) {

           
            $menuItem = MenuItem::where('branch_id', $branchId)
                ->where('sku', $data['menu_sku'])
                ->first();

            if (!$menuItem) {
                $this->command->warn(
                    "Menu SKU '{$data['menu_sku']}' Main Branch ma bhetiyena. Recipe skipped."
                );

                continue;
            }

            DB::transaction(function () use (
                $data,
                $menuItem,
                $branchId,
                &$recipeCount,
                &$ingredientCount
            ) {


                $recipe = Recipe::updateOrCreate(
                    [
                        'branch_id' => $branchId,
                        'menu_item_id' => $menuItem->id,
                    ],
                    [
                        'name' => $data['recipe_name'],
                        'instructions' => $data['instructions'],
                        'yield_quantity' => $data['yield_qty'],
                        'yield_unit_id' => $data['yield_unit']?->id,
                        'is_active' => true,
                    ]
                );


                $recipe->ingredients()->delete();

                $totalCost = 0;

               

                foreach ($data['ingredients'] as $itemSku => $ingData) {

                    // Inventory Item from Main Branch only
                    $inventoryItem = Item::where('branch_id', $branchId)
                        ->where('sku', $itemSku)
                        ->first();

                    if (!$inventoryItem) {
                        $this->command->warn(
                            "Inventory SKU '{$itemSku}' Main Branch ma bhetiyena. Ingredient skipped."
                        );

                        continue;
                    }

                    // Unit cost calculation
                    $unitCost = $ingData['qty'] > 0
                        ? $ingData['cost'] / $ingData['qty']
                        : 0;

                    RecipeIngredient::create([
                        'recipe_id' => $recipe->id,
                        'item_id' => $inventoryItem->id,
                        'quantity' => $ingData['qty'],
                        'unit_id' => $ingData['unit']?->id,
                        'unit_cost' => $unitCost,
                        'total_cost' => $ingData['cost'],
                        'wastage_percent' => 5.00,
                        'notes' => null,
                    ]);

                    $totalCost += $ingData['cost'];

                    $ingredientCount++;
                }

            
                $costPerPortion = $data['yield_qty'] > 0
                    ? $totalCost / $data['yield_qty']
                    : 0;

                $recipe->update([
                    'total_cost' => $totalCost,
                    'cost_per_portion' => $costPerPortion,
                ]);

                $recipeCount++;
            });
        }

    

        $this->command->info(
            "Main Branch #{$branchId}: {$recipeCount} recipes and {$ingredientCount} ingredients seeded."
        );
    }
}
