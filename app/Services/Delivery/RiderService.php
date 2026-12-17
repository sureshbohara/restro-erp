<?php

namespace App\Services\Delivery;

use App\Models\Delivery\Rider;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;

class RiderService extends BaseService
{
    protected array $searchable = ['name', 'phone', 'vehicle_no'];
    protected array $filterable = ['status', 'branch_id'];
    protected string $defaultSort = 'name';
    protected string $defaultDirection = 'asc';

    protected function model(): string
    {
        return Rider::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['staff']);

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
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('vehicle_no', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }
}