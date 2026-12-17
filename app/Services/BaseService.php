<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

abstract class BaseService
{
    abstract protected function model(): string;

    protected array $searchable = [];
    protected array $filterable = [];
    protected array $relations = [];

    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';
    protected string $statusColumn = 'status';

  
    protected array $booleanColumns = ['is_active', 'is_base', 'requires_reference', 'is_system_role'];

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

     
        if (!empty($filters['search']) && !empty($this->searchable)) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                foreach ($this->searchable as $field) {
                    if (str_contains($field, '.')) {
                        [$relation, $relationField] = explode('.', $field, 2);
                        $q->orWhereHas($relation, function (Builder $subQ) use ($relationField, $search) {
                            $subQ->where($relationField, 'like', "%{$search}%");
                        });
                    } else {
                        $q->orWhere($field, 'like', "%{$search}%");
                    }
                }
            });
        }

        // Filters
        foreach ($this->filterable as $field) {
            if (isset($filters[$field]) && $filters[$field] !== '' && $filters[$field] !== null) {
                $value = $filters[$field];

         
                if (in_array($field, $this->booleanColumns)) {
                    $value = filter_var($value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
                    if ($value === null) {
                        continue; 
                    }
                }

                if (is_array($value)) {
                    $query->whereIn($field, $value);
                } elseif (str_contains($field, '.')) {
                    [$relation, $relationField] = explode('.', $field, 2);
                    $query->whereHas($relation, function (Builder $subQ) use ($relationField, $value) {
                        $subQ->where($relationField, $value);
                    });
                } else {
                    $query->where($field, $value);
                }
            }
        }

        // Sorting
        $allowedSorts = array_merge($this->searchable, $this->filterable, ['created_at', 'updated_at', 'id', 'step_order']);
        $sort = in_array($filters['sort'] ?? '', $allowedSorts, true) ? $filters['sort'] : $this->defaultSort;

        $direction = strtolower($filters['direction'] ?? $this->defaultDirection);
        $direction = in_array($direction, ['asc', 'desc'], true) ? $direction : $this->defaultDirection;

        $query->orderBy($sort, $direction);

        return $query->paginate($perPage)->withQueryString();
    }

    public function find(string $id): Model
    {
        return $this->query()->findOrFail($id);
    }

    public function create(array $data): Model
    {
        return DB::transaction(fn () => $this->model()::create($data));
    }

    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $model->update($data);
            return $model->refresh();
        });
    }

    public function delete(Model $model): bool
    {
        return DB::transaction(fn () => (bool) $model->delete());
    }

    public function updateStatus(Model $model, mixed $statusValue): Model
    {
        $value = ($this->statusColumn === 'is_active')
            ? (bool) $statusValue
            : $statusValue;

        $model->update([$this->statusColumn => $value]);

        return $model->refresh();
    }

    protected function query(): Builder
    {
        return $this->model()::query()->with($this->relations);
    }
}