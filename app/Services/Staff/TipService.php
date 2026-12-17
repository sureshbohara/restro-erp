<?php
namespace App\Services\Staff;
use App\Models\Staff\Tip;
use App\Services\BaseService;

class TipService extends BaseService
{
    protected array $searchable = ['staff.name'];
    protected array $filterable = ['branch_id', 'tip_date'];
    protected array $relations = ['branch:id,name', 'staff:id,name'];
    protected string $defaultSort = 'tip_date';
    protected string $defaultDirection = 'desc';

    protected function model(): string { return Tip::class; }
}