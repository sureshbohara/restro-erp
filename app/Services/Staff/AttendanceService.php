<?php

namespace App\Services\Staff;

use App\Models\Staff\Attendance;
use App\Services\BaseService;
use Carbon\Carbon;

class AttendanceService extends BaseService
{
    protected array $searchable = ['staff.name', 'staff.employee_code'];
    protected array $filterable = ['staff.branch_id', 'status', 'attendance_date'];
    protected array $relations = ['staff:id,name,employee_code,designation'];
    protected string $defaultSort = 'attendance_date';
    protected string $defaultDirection = 'desc';

    protected function model(): string
    {
        return Attendance::class;
    }


    public function isPresentToday(int $staffId): bool
    {
        return $this->model()::where('staff_id', $staffId)
            ->whereDate('attendance_date', Carbon::today())
            ->where('status', 'present')
            ->exists();
    }
}