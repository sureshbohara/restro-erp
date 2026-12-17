<?php

namespace App\Services\Inventory;

use App\Models\Inventory\InventoryTransaction;
use App\Models\Inventory\Item;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class InventoryTransactionService extends BaseService
{
    protected array $searchable = ['transaction_no', 'remarks'];
    protected array $filterable = ['type', 'store_id', 'item_id'];
    protected string $defaultSort = 'transaction_date';
    protected string $defaultDirection = 'desc';

    protected function model(): string
    {
        return InventoryTransaction::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['item', 'store', 'creator']);

        if (! empty($filters['search'])) {
            $query->where('transaction_no', 'like', "%{$filters['search']}%")
                  ->orWhere('remarks', 'like', "%{$filters['search']}%");
        }

        if (! empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (! empty($filters['store_id'])) {
            $query->where('store_id', $filters['store_id']);
        }

        if (! empty($filters['item_id'])) {
            $query->where('item_id', $filters['item_id']);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function getStockOverview(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = Item::with(['unit', 'batches.store'])
            ->withSum('batches as current_stock', 'quantity')
            ->where('is_active', true);

        if (! empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('name', 'like', "%{$filters['search']}%")
                  ->orWhere('sku', 'like', "%{$filters['search']}%");
            });
        }

        if (! empty($filters['category'])) {
            $query->where('category', $filters['category']);
        }

        if (! empty($filters['low_stock'])) {
            $query->havingRaw('current_stock <= reorder_level');
        }

        return $query->orderBy('name', 'asc')
                     ->paginate($perPage)
                     ->withQueryString();
    }
}