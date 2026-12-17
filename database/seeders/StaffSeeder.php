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
        $branches = Branch::orderBy('id')->get();

        if ($branches->isEmpty()) {
            $this->command->error('❌ Branch bhetena! Kripaya pahila BranchSeeder run garnuhos.');
            return;
        }

        foreach ($branches as $branch) {
            $this->seedForBranch($branch);
        }

        $this->command->info("✅ Staff, Shifts, Attendance, Payroll ra Tips Successfully Seeded!");
    }

    private function seedForBranch(Branch $branch): void
    {
        $branchId     = $branch->id;
        $today        = Carbon::today();
        $currentMonth = Carbon::now()->format('Y-m');

     
        $shiftData = [
            ['name' => 'Morning Shift', 'start_time' => '09:00:00', 'end_time' => '17:00:00', 'is_active' => true],
            ['name' => 'Evening Shift', 'start_time' => '17:00:00', 'end_time' => '23:59:00', 'is_active' => true],
        ];

        $shifts = [];
        foreach ($shiftData as $s) {
            $shifts[$s['name']] = Shift::updateOrCreate(
                ['branch_id' => $branchId, 'name' => $s['name']],
                $s
            );
        }

    
        $staffTemplate = [
            [
                'seq'                => '001',
                'name'               => 'Ram Bahadur Thapa',
                'phone'              => '9841000001',
                'email'              => "ram.b{$branchId}@restaurant.com",
                'address'            => 'Koteshwor, Kathmandu',
                'designation'        => 'manager',
                'joining_date'       => Carbon::now()->subYears(2)->toDateString(),
                'basic_salary'       => 45000.00,
                'commission_percent' => 2.00,
                'status'             => 'active',
                'link_user_email'    => 'manager@pos.com',
            ],
            [
                'seq'                => '002',
                'name'               => 'Sita Sharma',
                'phone'              => '9841000002',
                'email'              => "sita.b{$branchId}@restaurant.com",
                'address'            => 'Baneshwor, Kathmandu',
                'designation'        => 'cashier',
                'joining_date'       => Carbon::now()->subMonths(8)->toDateString(),
                'basic_salary'       => 25000.00,
                'commission_percent' => 0.00,
                'status'             => 'active',
                'link_user_email'    => 'cashier@pos.com',
            ],
            [
                'seq'                => '003',
                'name'               => 'Hari Krishna',
                'phone'              => '9841000003',
                'email'              => "hari.b{$branchId}@restaurant.com",
                'address'            => 'Lalitpur',
                'designation'        => 'waiter',
                'joining_date'       => Carbon::now()->subMonths(3)->toDateString(),
                'basic_salary'       => 18000.00,
                'commission_percent' => 1.00,
                'status'             => 'active',
                'link_user_email'    => null,
            ],
            [
                'seq'                => '004',
                'name'               => 'Gita Rai',
                'phone'              => '9841000004',
                'email'              => "gita.b{$branchId}@restaurant.com",
                'address'            => 'Bhaktapur',
                'designation'        => 'chef',
                'joining_date'       => Carbon::now()->subYear(1)->toDateString(),
                'basic_salary'       => 35000.00,
                'commission_percent' => 0.00,
                'status'             => 'active',
                'link_user_email'    => null,
            ],
            [
                'seq'                => '005',
                'name'               => 'Bikash Tamang',
                'phone'              => '9841000005',
                'email'              => "bikash.b{$branchId}@restaurant.com",
                'address'            => 'Chabahil, Kathmandu',
                'designation'        => 'rider',
                'joining_date'       => Carbon::now()->subMonths(6)->toDateString(),
                'basic_salary'       => 20000.00,
                'commission_percent' => 0.00,
                'status'             => 'active',
                'link_user_email'    => null,
            ],
        ];

        $createdStaff = [];

        foreach ($staffTemplate as $data) {
            $employeeCode = "BR-{$branchId}-EMP-{$data['seq']}"; 

            $userId = null;
            if (!empty($data['link_user_email'])) {
                $userId = User::where('email', $data['link_user_email'])->value('id');
            }

            $payload = [
                'branch_id'          => $branchId,
                'user_id'            => $userId,
                'employee_code'      => $employeeCode,
                'name'               => $data['name'],
                'phone'              => $data['phone'],
                'email'              => $data['email'],
                'address'            => $data['address'],
                'designation'        => $data['designation'],
                'joining_date'       => $data['joining_date'],
                'basic_salary'       => $data['basic_salary'],
                'commission_percent' => $data['commission_percent'],
                'status'             => $data['status'],
            ];

            $staff = Staff::updateOrCreate(
                [
                    'branch_id'     => $branchId,
                    'employee_code' => $employeeCode,
                ],
                $payload
            );

            $createdStaff[$data['designation']][] = $staff;
        }

    
        $assignments = [
            ['designation' => 'waiter',  'shift' => 'Morning Shift', 'status' => 'scheduled'],
            ['designation' => 'cashier', 'shift' => 'Morning Shift', 'status' => 'scheduled'],
            ['designation' => 'chef',    'shift' => 'Morning Shift', 'status' => 'scheduled'],
        ];

        foreach ($assignments as $a) {
            $staff = $createdStaff[$a['designation']][0] ?? null;
            $shift = $shifts[$a['shift']] ?? null;

            if ($staff && $shift) {
                StaffShift::updateOrCreate(
                    [
                        'staff_id'   => $staff->id,
                        'shift_date' => $today->toDateString(),
                    ],
                    [
                        'shift_id' => $shift->id,
                        'status'   => $a['status'],
                    ]
                );
            }
        }

   
        $cashier = $createdStaff['cashier'][0] ?? null;
        if ($cashier) {
            $checkIn    = Carbon::today()->setTime(9, 15);
            $checkOut   = Carbon::today()->setTime(17, 5);
            $totalHours = round($checkIn->diffInMinutes($checkOut) / 60, 2);

            Attendance::updateOrCreate(
                [
                    'staff_id'        => $cashier->id,
                    'attendance_date' => $today->toDateString(),
                ],
                [
                    'check_in'    => $checkIn,
                    'check_out'   => $checkOut,
                    'total_hours' => $totalHours,
                    'status'      => 'present',
                    'remarks'     => 'Regular shift',
                ]
            );
        }

        $manager = $createdStaff['manager'][0] ?? null;
        if ($manager) {
            $basic      = (float) $manager->basic_salary;
            $allowances = 5000.00;
            $commission = 0.00;
            $tips       = 0.00;
            $overtime   = 0.00;
            $deductions = 1000.00;

            $net = $basic + $allowances + $commission + $tips + $overtime - $deductions;

            Payroll::updateOrCreate(
                [
                    'staff_id' => $manager->id,
                    'month'    => $currentMonth,
                ],
                [
                    'basic_salary'    => $basic,
                    'allowances'      => $allowances,
                    'commission'      => $commission,
                    'tips'            => $tips,
                    'overtime_amount' => $overtime,
                    'deductions'      => $deductions,
                    'net_salary'      => $net,
                    'status'          => 'draft',
                    'paid_date'       => null,
                ]
            );
        }


        $waiter = $createdStaff['waiter'][0] ?? null;
        if ($waiter) {
            Tip::updateOrCreate(
                [
                    'branch_id' => $branchId,
                    'staff_id'  => $waiter->id,
                    'tip_date'  => $today->toDateString(),
                    'order_id'  => null,
                    'amount'    => 150.00,
                ],
                [
                    'payment_method' => 'cash',
                ]
            );
        }
    }
}