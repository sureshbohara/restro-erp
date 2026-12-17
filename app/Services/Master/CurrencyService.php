<?php

namespace App\Services\Master;

use App\Models\Master\Currency;
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;

class CurrencyService extends BaseService
{
    protected array $searchable = ['code', 'name'];
    protected array $filterable = ['is_base'];
    protected string $statusColumn = 'is_base';

    protected function model(): string
    {
        return Currency::class;
    }

    public function setBase(Currency $currency): void
    {
        DB::transaction(function () use ($currency) {
            Currency::where('is_base', true)->update(['is_base' => false]);
            $currency->update(['is_base' => true]);
        });
    }
}