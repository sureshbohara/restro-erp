<?php

namespace App\Services\Kitchen;

use App\Models\Kitchen\PreparationCounter;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class PreparationCounterService extends BaseService
{
   
    protected array $searchable = ['name', 'printer_ip'];

 
    protected array $filterable = ['is_active', 'branch_id'];

 
    protected string $defaultSort = 'name';
    protected string $defaultDirection = 'asc';
    protected string $statusColumn = 'is_active';

 
    protected function model(): string
    {
        return PreparationCounter::class;
    }

  
    public function getAll(array $filters = [], int $perPage = 20, ?int $branchId = null): LengthAwarePaginator
    {
        $query = $this->query();


        if ($branchId > 0) {
            $query->where('branch_id', $branchId);
        }


        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('printer_ip', 'like', "%{$search}%");
            });
        }

    
        if (isset($filters['is_active']) && $filters['is_active'] !== '') {
            $query->where('is_active', filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN));
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }
}