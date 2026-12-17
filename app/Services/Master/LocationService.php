<?php

namespace App\Services\Master;

use App\Models\Master\Location;
use App\Services\BaseService;
use Illuminate\Pagination\LengthAwarePaginator;

class LocationService extends BaseService
{
    protected array $searchable = ['name', 'code'];
    protected array $filterable = ['type', 'is_active', 'parent_id'];
    protected array $relations = ['parent:id,name'];
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return Location::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

   
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
            });
        }

     
        if (!empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (isset($filters['is_active']) && $filters['is_active'] !== '') {
            $isActive = filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($isActive !== null) {
                $query->where('is_active', $isActive);
            }
        }

  
        if (!empty($filters['parent_id'])) {
            $query->where('parent_id', $filters['parent_id']);
        }

        return $query->latest('created_at')->paginate($perPage)->withQueryString();
    }

    public function getLocationTypes(): array
    {
        return [
            ['value' => 'province', 'label' => 'Province'],
            ['value' => 'district', 'label' => 'District'],
            ['value' => 'municipality', 'label' => 'Municipality'],
            ['value' => 'ward', 'label' => 'Ward'],
            ['value' => 'city', 'label' => 'City'],
            ['value' => 'warehouse', 'label' => 'Warehouse'],
            ['value' => 'port', 'label' => 'Port'],
        ];
    }

    public function getParentLocations(): array
    {
        return Location::active()
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn($l) => ['value' => $l->id, 'label' => $l->name])
            ->values()
            ->all();
    }
}