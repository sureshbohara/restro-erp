<?php

namespace App\Services\Table;

use App\Models\Table\TableAssignment;
use App\Services\BaseService;
use Illuminate\Pagination\LengthAwarePaginator;

class TableAssignmentService extends BaseService
{
    protected array $filterable = ['date', 'staff_id', 'table_id'];
    protected array $relations = ['table', 'staff'];

    protected function model(): string
    {
        return TableAssignment::class;
    }

 
    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

        if (!empty($filters['date'])) {
            $query->whereDate('assigned_date', $filters['date']);
        } else {

            $query->whereDate('assigned_date', today());
        }

        if (!empty($filters['staff_id'])) {
            $query->where('staff_id', $filters['staff_id']);
        }

        return $query->orderBy('assigned_date', 'desc')
                     ->paginate($perPage)
                     ->withQueryString();
    }
}