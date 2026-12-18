<?php

namespace App\Services\Accounting;

use App\Models\Accounting\AccountGroup;
use App\Services\BaseService;

class AccountGroupService extends BaseService
{
    protected array $searchable = ['name', 'code'];
    protected array $filterable = ['type', 'is_active', 'parent_id'];
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return AccountGroup::class;
    }

    public function getTypes(): array
    {
        return [
            ['value' => 'asset', 'label' => 'Asset'],
            ['value' => 'liability', 'label' => 'Liability'],
            ['value' => 'equity', 'label' => 'Equity'],
            ['value' => 'income', 'label' => 'Income'],
            ['value' => 'expense', 'label' => 'Expense'],
        ];
    }

    public function getParentGroups(?int $excludeId = null): array
    {
        return AccountGroup::where('is_active', true)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->orderBy('name')
            ->get(['id', 'name', 'type'])
            ->map(fn($g) => [
                'value' => $g->id,
                'label' => $g->name . ' (' . ucfirst($g->type) . ')',
            ])
            ->toArray();
    }
}