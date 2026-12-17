<?php

namespace App\Services\Master;

use App\Models\Master\NumberSequence;
use App\Services\BaseService;

class NumberSequenceService extends BaseService
{
    protected array $searchable = ['name'];
    protected array $filterable = ['is_active'];
    protected string $statusColumn = 'is_active';
    

    protected function model(): string
    {
        return NumberSequence::class;
    }
}