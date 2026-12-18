<?php

namespace App\Services\Accounting;

use App\Models\Accounting\BankAccount;
use App\Services\BaseService;

class BankAccountService extends BaseService
{
    protected array $searchable = ['bank_name', 'account_number', 'account_holder_name'];
    protected array $filterable = ['is_active'];
    protected array $relations = ['account'];
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return BankAccount::class;
    }
}