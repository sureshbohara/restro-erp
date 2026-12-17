<?php

namespace App\Services\Master;

use App\Models\Master\PaymentMethod;
use App\Services\BaseService;

class PaymentMethodService extends BaseService
{
    protected array $searchable = ['code', 'name'];
    protected array $filterable = ['is_active'];
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return PaymentMethod::class;
    }
}