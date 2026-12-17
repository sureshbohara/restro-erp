<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Staff\Staff;
use App\Models\Order\Order;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class StaffReportController extends Controller
{
    
    public function performance(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

        $staff = Staff::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('status', 'active')
            ->select('id', 'name', 'designation', 'employee_code')
            ->get()
            ->map(function ($member) use ($branchId, $from, $to) {
                $orders = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
                    ->where('waiter_id', $member->id)
                    ->whereBetween('created_at', [$from, $to])
                    ->where('status', 'paid');

                $member->total_orders = $orders->count();
                $member->total_sales = $orders->sum('total_amount');
                $member->avg_order_value = $member->total_orders > 0
                    ? $member->total_sales / $member->total_orders
                    : 0;

                return $member;
            })
            ->sortByDesc('total_sales')
            ->values();

        $summary = [
            'total_staff' => $staff->count(),
            'total_sales' => $staff->sum('total_sales'),
            'total_orders' => $staff->sum('total_orders'),
            'top_performer' => $staff->first(),
        ];

        return Inertia::render('Reports/Staff/Performance', [
            'filters' => compact('from', 'to'),
            'staff' => $staff,
            'summary' => $summary,
        ]);
    }

  
    public function attendance(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $month = $request->input('month', Carbon::now()->format('Y-m'));

        $staff = Staff::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('status', 'active')
            ->select('id', 'name', 'designation', 'employee_code')
            ->get()
            ->map(function ($member) use ($month) {
                $attendance = DB::table('attendances')
                    ->where('staff_id', $member->id)
                    ->whereYear('attendance_date', Carbon::parse($month)->year)
                    ->whereMonth('attendance_date', Carbon::parse($month)->month);

                $member->present = $attendance->where('status', 'present')->count();
                $member->absent = $attendance->where('status', 'absent')->count();
                $member->late = $attendance->where('status', 'late')->count();
                $member->leave = $attendance->where('status', 'leave')->count();
                $member->total_days = $member->present + $member->absent + $member->late + $member->leave;

                return $member;
            });

        return Inertia::render('Reports/Staff/Attendance', [
            'filters' => compact('month'),
            'staff' => $staff,
        ]);
    }
}