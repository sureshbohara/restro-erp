<?php

namespace App\Services\CRM;

use App\Models\CRM\MembershipTier;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class MembershipTierService extends BaseService
{
    protected array $searchable = ['name'];
    protected string $defaultSort = 'min_spend';
    protected string $defaultDirection = 'asc';
    protected string $statusColumn = 'is_active';

    protected function model(): string { return MembershipTier::class; }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

        if (!empty($filters['search'])) {
            $query->where('name', 'like', "%{$filters['search']}%");
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)->paginate($perPage)->withQueryString();
    }
}