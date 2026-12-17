<?php

namespace App\Services\Purchase;

use App\Models\Purchase\Supplier;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class SupplierService extends BaseService
{
    protected array $searchable = ['name', 'code', 'contact_person', 'phone'];

    protected array $filterable = ['status'];

    protected string $defaultSort = 'name';

    protected string $defaultDirection = 'asc';

    protected string $statusColumn = 'status';

    protected array $booleanColumns = ['status'];

    protected function model(): string
    {
        return Supplier::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

        if (!empty($filters['search'])) {
            $search = $filters['search'];

            $query->where(function (Builder $q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%")
                  ->orWhere('contact_person', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

  
        if (isset($filters['status']) && $filters['status'] !== '' && $filters['status'] !== null) {
            $statusValue = filter_var($filters['status'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);

            if ($statusValue !== null) {
                $query->where('status', $statusValue);
            }
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }
}