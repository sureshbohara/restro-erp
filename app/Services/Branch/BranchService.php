<?php

namespace App\Services\Branch;

use App\Models\Branch\Branch;
use App\Services\BaseService;

class BranchService extends BaseService
{
    protected array $searchable = ['name', 'code', 'phone', 'email'];
    protected array $filterable = ['type', 'status'];
    protected string $statusColumn = 'status';

    protected function model(): string
    {
        return Branch::class;
    }

    public function getTypes(): array
    {
        return [
            ['value' => 'branch', 'label' => 'Main Branch'],
            ['value' => 'franchise', 'label' => 'Franchise'],
            ['value' => 'outlet', 'label' => 'Outlet'],
        ];
    }

    public function getParentBranches(): array
    {
        return Branch::where('status', 'active')
            ->get(['id', 'name'])
            ->map(fn($b) => ['value' => $b->id, 'label' => $b->name])
            ->toArray();
    }
}