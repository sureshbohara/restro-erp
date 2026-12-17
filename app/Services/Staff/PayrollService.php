<?php

namespace App\Services\Staff;

use App\Models\Staff\Payroll;
use App\Models\Staff\Staff;
use App\Models\Staff\Attendance;
use App\Models\Staff\Tip;
use App\Services\BaseService;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class PayrollService extends BaseService
{
    protected array $searchable = ['staff.name', 'staff.employee_code'];
    protected array $filterable = ['month', 'status', 'staff.branch_id'];
    protected array $relations = ['staff:id,name,employee_code,branch_id,basic_salary'];
    protected string $statusColumn = 'status';

    protected function model(): string
    {
        return Payroll::class;
    }

    public function generateMonthlyPayroll(string $branchId, string $month): void
    {
        DB::transaction(function () use ($branchId, $month) {
            $carbonMonth = Carbon::parse($month);
            $totalDaysInMonth = $carbonMonth->daysInMonth;

            $staffMembers = Staff::where('branch_id', $branchId)
                                 ->where('status', 'active')
                                 ->get();

            foreach ($staffMembers as $staff) {
         
                $attendanceStats = Attendance::where('staff_id', $staff->id)
                    ->whereYear('attendance_date', $carbonMonth->year)
                    ->whereMonth('attendance_date', $carbonMonth->month)
                    ->selectRaw("
                        SUM(CASE WHEN status IN ('present', 'late') THEN 1 ELSE 0 END) as full_days,
                        SUM(CASE WHEN status = 'half_day' THEN 0.5 ELSE 0 END) as half_days
                    ")
                    ->first();

                $presentDays = ($attendanceStats->full_days ?? 0) + ($attendanceStats->half_days ?? 0);
                $absentDays = max(0, $totalDaysInMonth - $presentDays);

         
                $totalTips = Tip::where('staff_id', $staff->id)
                    ->whereYear('tip_date', $carbonMonth->year)
                    ->whereMonth('tip_date', $carbonMonth->month)
                    ->sum('amount');

       
                $perDaySalary = $staff->basic_salary / $totalDaysInMonth;
                $deductions = $absentDays * $perDaySalary;

 
                $netSalary = max(0, ($staff->basic_salary + $totalTips) - $deductions);

            
                $this->model()::updateOrCreate(
                    ['staff_id' => $staff->id, 'month' => $month],
                    [
                        'basic_salary'    => $staff->basic_salary,
                        'allowances'      => 0,
                        'commission'      => 0,
                        'tips'            => $totalTips,
                        'overtime_amount' => 0,
                        'deductions'      => $deductions,
                        'net_salary'      => $netSalary,
                        'working_days'    => round($presentDays, 1), 
                        'absent_days'     => round($absentDays, 1),
                        'status'          => 'draft',
                    ]
                );
            }
        });
    }
}