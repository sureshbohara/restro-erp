<?php

namespace App\Services\Inventory;

use App\Models\Inventory\Item;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;

class ItemService extends BaseService
{
    protected array $searchable = ['name', 'sku', 'category'];
    protected array $filterable = ['is_active', 'category', 'track_expiry'];
    protected string $defaultSort = 'name';
    protected string $defaultDirection = 'asc';
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return Item::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

        $user = Auth::user();
        if ($user && ! $user->hasRole('super_admin')) {
            $branchId = $user->staff?->branch_id;
            if ($branchId) {
                $query->where('branch_id', $branchId);
            }
        }

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%")
                  ->orWhere('category', 'like', "%{$search}%");
            });
        }

        if (isset($filters['category']) && $filters['category'] !== '') {
            $query->where('category', $filters['category']);
        }

        if (isset($filters['is_active']) && $filters['is_active'] !== '') {
            $isActive = filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN);
            $query->where('is_active', $isActive);
        }

        if (! empty($filters['low_stock'])) {
            $query->whereRaw(
                '(SELECT COALESCE(SUM(quantity), 0) FROM inventory_batches WHERE item_id = items.id) <= items.reorder_level'
            );
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function getCategories(): array
    {
        $categories = config('inventory.item_categories', []);
        
        return collect($categories)->map(function ($label, $value) {
            return [
                'value' => $value,
                'label' => $label,
            ];
        })->values()->all();
    }
}