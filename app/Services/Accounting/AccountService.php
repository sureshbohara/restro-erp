<?php

namespace App\Services\Accounting;

use App\Models\Accounting\Account;
use App\Services\BaseService;

class AccountService extends BaseService
{
    protected array $searchable = ['name', 'code'];
    protected array $filterable = ['account_group_id', 'is_active'];
    protected array $relations = ['group'];
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return Account::class;
    }

    public function getAccountsForDropdown(): array
    {
        return Account::where('is_active', true)
            ->with('group')
            ->orderBy('code')
            ->get()
            ->map(fn($a) => [
                'value' => $a->id,
                'label' => $a->code . ' - ' . $a->name . ' (' . $a->group->name . ')',
            ])
            ->toArray();
    }
}