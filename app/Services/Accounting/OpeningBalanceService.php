<?php

namespace App\Services\Accounting;

use App\Models\Accounting\OpeningBalance;
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;

class OpeningBalanceService extends BaseService
{
    protected array $searchable = ['party_type', 'remarks'];
    protected array $filterable = ['branch_id', 'party_type', 'type'];
    

    protected array $relations = ['branch', 'account', 'party']; 

    protected function model(): string
    {
        return OpeningBalance::class;
    }

    public function createOpeningBalances(array $data): void
    {
        DB::transaction(function () use ($data) {
            foreach ($data['items'] as $item) {
                OpeningBalance::updateOrCreate(
                    [
                        'branch_id' => $data['branch_id'],
                        'party_type' => $item['party_type'],
                        'party_id' => $item['party_id'],
                        'account_id' => $item['account_id'],
                    ],
                    [
                        'amount' => $item['amount'],
                        'type' => $item['type'],
                        'as_of_date' => $data['as_of_date'],
                        'remarks' => $item['remarks'] ?? null,
                    ]
                );
            }
        });
    }
}