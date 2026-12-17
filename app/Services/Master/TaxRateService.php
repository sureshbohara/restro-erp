<?php

namespace App\Services\Master;

use App\Models\Master\TaxRate;
use App\Services\BaseService;

class TaxRateService extends BaseService
{
    protected array $searchable = ['name'];
    protected array $filterable = ['type', 'is_active'];
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return TaxRate::class;
    }

    public function getTypes(): array
    {
        return [
            ['value' => 'vat', 'label' => 'VAT'],
            ['value' => 'service_charge', 'label' => 'Service Charge'],
            ['value' => 'other', 'label' => 'Other'],
        ];
    }
}