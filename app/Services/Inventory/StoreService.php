<?php

namespace App\Services\Inventory;

use App\Models\Inventory\Store;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class StoreService extends BaseService
{
    protected array $searchable = ['name', 'code'];
    protected array $filterable = ['is_active', 'branch_id', 'type'];
    protected string $defaultSort = 'name';
    protected string $defaultDirection = 'asc';
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return Store::class;
    }

    public function getAll(array $filters = [], int $perPage = 20, ?int $branchId = null): LengthAwarePaginator
    {
        $query = $this->query();

        if ($branchId !== null && $branchId > 0) {
            $query->where('branch_id', $branchId);
        }

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
            });
        }

        if (isset($filters['type']) && $filters['type'] !== '') {
            $query->where('type', $filters['type']);
        }

        if (isset($filters['is_active']) && $filters['is_active'] !== '') {
            $isActive = filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN);
            $query->where('is_active', $isActive);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }
}