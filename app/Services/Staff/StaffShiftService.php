<?php
namespace App\Services\Staff;
use App\Models\Staff\StaffShift;
use App\Services\BaseService;

class StaffShiftService extends BaseService
{
    protected array $searchable = ['staff.name', 'shift.name'];
    protected array $filterable = ['status', 'shift_date'];
    protected array $relations = ['staff:id,name,employee_code', 'shift:id,name'];
    protected string $defaultSort = 'shift_date';
    protected string $defaultDirection = 'desc';

    protected function model(): string { return StaffShift::class; }
}