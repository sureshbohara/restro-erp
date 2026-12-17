<?php

namespace App\Services\Master;

use App\Models\Master\Unit;
use App\Services\BaseService;

class UnitService extends BaseService
{
    protected array $searchable = ['name', 'symbol'];
    protected array $filterable = ['is_active'];
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return Unit::class;
    }
}