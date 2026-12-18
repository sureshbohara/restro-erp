<?php

namespace App\Services\Staff;

use App\Models\Staff\Payroll;
use App\Models\Staff\Staff;
use App\Models\Staff\Attendance;
use App\Models\Staff\Tip;
use App\Services\BaseService;
use App\Services\Concerns\CreatesJournalEntry; 
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class PayrollService extends BaseService
{
    use CreatesJournalEntry; 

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

  
    public function approvePayroll(Payroll $payroll): Payroll
    {
        if ($payroll->status !== 'draft') {
            throw new \RuntimeException('Only draft payrolls can be approved.');
        }

        $payroll->update(['status' => 'approved']);

        return $payroll->fresh(['staff']);
    }

  
    public function markAsPaid(Payroll $payroll, string $paymentMethod = 'cash'): Payroll
    {
        return DB::transaction(function () use ($payroll, $paymentMethod) {
            if ($payroll->status === 'paid') {
                throw new \RuntimeException('Payroll is already paid.');
            }

            if ($payroll->status === 'draft') {
                throw new \RuntimeException('Please approve the payroll before marking as paid.');
            }

  
            $payroll->update([
                'status'    => 'paid',
                'paid_date' => Carbon::today()->toDateString(),
            ]);

      
            if ($payroll->net_salary > 0) {
         
                $creditAccountCode = $paymentMethod === 'bank'
                    ? config('accounting.hr.bank')     
                    : config('accounting.hr.cash');   

                $this->createJournalEntry(
                    reference: $payroll,
                    linesConfig: [
                        [
                   
                            'account_code' => config('accounting.hr.salaries_expense'), 
                            'debit'        => $payroll->net_salary,
                            'credit'       => 0,
                            'description'  => "Salary Expense - {$payroll->staff->name} ({$payroll->month})",
                        ],
                        [
                     
                            'account_code' => $creditAccountCode,
                            'debit'        => 0,
                            'credit'       => $payroll->net_salary,
                            'description'  => "Salary Paid to {$payroll->staff->name} via " . ucfirst($paymentMethod),
                        ],
                    ],
                    meta: [
                        'branch_id'   => $payroll->staff->branch_id,
                        'entry_date'  => $payroll->paid_date,
                        'description' => "Payroll paid for {$payroll->month} - {$payroll->staff->name} (Rs. {$payroll->net_salary})",
                    ]
                );
            }

            return $payroll->fresh(['staff']);
        });
    }

   
    public function reversePaidPayroll(Payroll $payroll): Payroll
    {
        return DB::transaction(function () use ($payroll) {
            if ($payroll->status !== 'paid') {
                throw new \RuntimeException('Only paid payrolls can be reversed.');
            }

     
            $this->reverseJournalEntry($payroll);

        
            $payroll->update([
                'status'    => 'approved',
                'paid_date' => null,
            ]);

            return $payroll->fresh(['staff']);
        });
    }


    public function approve(Payroll $payroll){
        try {
            $this->service->approvePayroll($payroll);
            return back()->with('success', 'Payroll approved successfully. You can now mark it as paid.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

}