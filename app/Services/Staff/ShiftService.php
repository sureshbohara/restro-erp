<?php
namespace App\Services\Staff;
use App\Models\Staff\Shift;
use App\Services\BaseService;

class ShiftService extends BaseService
{
    protected array $searchable = ['name'];
    protected array $filterable = ['branch_id', 'is_active'];
    protected array $relations = ['branch:id,name'];
    protected string $statusColumn = 'is_active';

    protected function model(): string { return Shift::class; }
}