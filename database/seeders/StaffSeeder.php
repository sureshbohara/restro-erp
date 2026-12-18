<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Staff\Staff;
use App\Models\Staff\Shift;
use App\Models\Staff\StaffShift;
use App\Models\Staff\Attendance;
use App\Models\Staff\Payroll;
use App\Models\Staff\Tip;
use App\Models\Auth\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;


class StaffSeeder extends Seeder
{
    public function run(): void
    {
        // Get Main Branch only
        $mainBranch = Branch::where('code', 'MAIN')->first();

        if (!$mainBranch) {
            $this->command->error(
                'Main Branch not found! Please run BranchSeeder first.'
            );

            return;
        }

        // Seed data only for Main Branch
        $this->seedForBranch($mainBranch);

        $this->command->info(
            'Staff, Shifts, Attendance, Payroll and Tips seeded successfully for Main Branch!'
        );
    }

    private function seedForBranch(Branch $branch): void
    {
        $branchId = $branch->id;

        $today = Carbon::today();
        $currentMonth = Carbon::now()->startOfMonth()->format('Y-m');

        /*
        |--------------------------------------------------------------------------
        | 1. Create Shifts
        |--------------------------------------------------------------------------
        */

        $morningShift = Shift::updateOrCreate(
            [
                'branch_id' => $branchId,
                'name' => 'Morning Shift',
            ],
            [
                'start_time' => '09:00:00',
                'end_time' => '17:00:00',
                'is_active' => true,
            ]
        );

        $eveningShift = Shift::updateOrCreate(
            [
                'branch_id' => $branchId,
                'name' => 'Evening Shift',
            ],
            [
                'start_time' => '17:00:00',
                'end_time' => '23:59:00',
                'is_active' => true,
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | 2. Staff Data
        |--------------------------------------------------------------------------
        */

        $staffData = [
            [
                'employee_code' => "BR-{$branchId}-EMP-001",
                'name' => 'Ram Bahadur Thapa',
                'phone' => '9841000001',
                'email' => 'ram.b' . $branchId . '@restaurant.com',
                'gender' => 'male',
                'address' => 'Kathmandu, Nepal',
                'designation' => 'manager',
                'joining_date' => Carbon::now()->subYears(2)->toDateString(),
                'basic_salary' => 45000,
                'commission_percent' => 2,
                'link_user_email' => 'manager@pos.com',
            ],
            [
                'employee_code' => "BR-{$branchId}-EMP-002",
                'name' => 'Sita Sharma',
                'phone' => '9841000002',
                'email' => 'sita.b' . $branchId . '@restaurant.com',
                'gender' => 'female',
                'address' => 'Lalitpur, Nepal',
                'designation' => 'cashier',
                'joining_date' => Carbon::now()->subMonths(8)->toDateString(),
                'basic_salary' => 25000,
                'commission_percent' => 0,
                'link_user_email' => 'cashier@pos.com',
            ],
            [
                'employee_code' => "BR-{$branchId}-EMP-003",
                'name' => 'Hari Krishna',
                'phone' => '9841000003',
                'email' => 'hari.b' . $branchId . '@restaurant.com',
                'gender' => 'male',
                'address' => 'Bhaktapur, Nepal',
                'designation' => 'waiter',
                'joining_date' => Carbon::now()->subMonths(3)->toDateString(),
                'basic_salary' => 18000,
                'commission_percent' => 1,
                'link_user_email' => null,
            ],
            [
                'employee_code' => "BR-{$branchId}-EMP-004",
                'name' => 'Gita Rai',
                'phone' => '9841000004',
                'email' => 'gita.b' . $branchId . '@restaurant.com',
                'gender' => 'female',
                'address' => 'Kathmandu, Nepal',
                'designation' => 'chef',
                'joining_date' => Carbon::now()->subYear()->toDateString(),
                'basic_salary' => 35000,
                'commission_percent' => 0,
                'link_user_email' => null,
            ],
            [
                'employee_code' => "BR-{$branchId}-EMP-005",
                'name' => 'Bikash Tamang',
                'phone' => '9841000005',
                'email' => 'bikash.b' . $branchId . '@restaurant.com',
                'gender' => 'male',
                'address' => 'Kirtipur, Nepal',
                'designation' => 'rider',
                'joining_date' => Carbon::now()->subMonths(6)->toDateString(),
                'basic_salary' => 20000,
                'commission_percent' => 0,
                'link_user_email' => null,
            ],
        ];

        /*
        |--------------------------------------------------------------------------
        | 3. Create Staff
        |--------------------------------------------------------------------------
        */

        $staffByDesignation = [];

        foreach ($staffData as $data) {

            $userId = null;

            if (!empty($data['link_user_email'])) {
                $user = User::where(
                    'email',
                    $data['link_user_email']
                )->first();

                $userId = $user?->id;
            }

            $staff = Staff::updateOrCreate(
                [
                    'branch_id' => $branchId,
                    'employee_code' => $data['employee_code'],
                ],
                [
                    'user_id' => $userId,
                    'name' => $data['name'],
                    'phone' => $data['phone'],
                    'email' => $data['email'],
                    'gender' => $data['gender'],
                    'address' => $data['address'],
                    'designation' => $data['designation'],
                    'joining_date' => $data['joining_date'],
                    'basic_salary' => $data['basic_salary'],
                    'commission_percent' => $data['commission_percent'],
                    'status' => 'active',
                ]
            );

            $staffByDesignation[$data['designation']] = $staff;
        }

        /*
        |--------------------------------------------------------------------------
        | 4. Assign Staff Shifts
        |--------------------------------------------------------------------------
        */

        $shiftAssignments = [
            [
                'designation' => 'waiter',
                'shift' => $morningShift,
            ],
            [
                'designation' => 'cashier',
                'shift' => $morningShift,
            ],
            [
                'designation' => 'chef',
                'shift' => $morningShift,
            ],
            [
                'designation' => 'rider',
                'shift' => $eveningShift,
            ],
        ];

        foreach ($shiftAssignments as $assignment) {

            $staff = $staffByDesignation[$assignment['designation']] ?? null;

            if (!$staff) {
                continue;
            }

            StaffShift::updateOrCreate(
                [
                    'staff_id' => $staff->id,
                    'shift_id' => $assignment['shift']->id,
                    'shift_date' => $today->toDateString(),
                ],
                [
                    'status' => 'scheduled',
                ]
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 5. Attendance
        |--------------------------------------------------------------------------
        */

        $cashier = $staffByDesignation['cashier'] ?? null;

        if ($cashier) {
            Attendance::updateOrCreate(
                [
                    'staff_id' => $cashier->id,
                    'attendance_date' => $today->toDateString(),
                ],
                [
                    'check_in' => $today->copy()->setTime(9, 15),
                    'check_out' => $today->copy()->setTime(17, 5),
                    'total_hours' => 7.83,
                    'status' => 'present',
                    'check_in_method' => 'manual',
                    'remarks' => 'Seeded attendance record',
                ]
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 6. Payroll
        |--------------------------------------------------------------------------
        */

        $manager = $staffByDesignation['manager'] ?? null;

        if ($manager) {

            $basicSalary = (float) $manager->basic_salary;
            $allowances = 5000;
            $commission = 0;
            $tips = 0;
            $overtimeAmount = 0;
            $deductions = 1000;

            $netSalary = $basicSalary
                + $allowances
                + $commission
                + $tips
                + $overtimeAmount
                - $deductions;

            Payroll::updateOrCreate(
                [
                    'staff_id' => $manager->id,
                    'month' => $currentMonth,
                ],
                [
                    'basic_salary' => $basicSalary,
                    'allowances' => $allowances,
                    'commission' => $commission,
                    'tips' => $tips,
                    'overtime_amount' => $overtimeAmount,
                    'deductions' => $deductions,
                    'net_salary' => $netSalary,
                    'status' => 'draft',
                    'paid_date' => null,
                    'working_days' => 26,
                    'absent_days' => 0,
                ]
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 7. Tips
        |--------------------------------------------------------------------------
        */

        $waiter = $staffByDesignation['waiter'] ?? null;

        if ($waiter) {
            Tip::updateOrCreate(
                [
                    'branch_id' => $branchId,
                    'staff_id' => $waiter->id,
                    'tip_date' => $today->toDateString(),
                    'order_id' => null,
                    'amount' => 150,
                ],
                [
                    'payment_method' => 'cash',
                ]
            );
        }
    }
}
