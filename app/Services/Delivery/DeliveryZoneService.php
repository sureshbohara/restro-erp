<?php

namespace App\Services\Delivery;

use App\Models\Delivery\DeliveryZone;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;

class DeliveryZoneService extends BaseService
{
    protected array $searchable = ['name'];
    protected array $filterable = ['is_active', 'branch_id'];
    protected string $defaultSort = 'name';
    protected string $defaultDirection = 'asc';
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return DeliveryZone::class;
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
                $q->where('name', 'like', "%{$search}%");
            });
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