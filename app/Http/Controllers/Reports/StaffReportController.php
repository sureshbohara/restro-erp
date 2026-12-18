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
    private function dateRange(Request $request): array
    {
        $request->validate([
            'from' => 'nullable|date',
            'to'   => 'nullable|date|after_or_equal:from',
        ]);

        return [
            $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d')),
            $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d')),
        ];
    }

    public function performance(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

 
        $salesByWaiter = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->select(
                'waiter_id',
                DB::raw('COUNT(*) as total_orders'),
                DB::raw('SUM(total_amount) as total_sales')
            )
            ->groupBy('waiter_id')
            ->get()
            ->keyBy('waiter_id');

        $staff = Staff::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('status', 'active')
            ->select('id', 'name', 'designation', 'employee_code')
            ->get()
            ->map(function ($member) use ($salesByWaiter) {
                $stats = $salesByWaiter->get($member->id);

                $member->total_orders    = $stats->total_orders ?? 0;
                $member->total_sales     = (float) ($stats->total_sales ?? 0);
                $member->avg_order_value = $member->total_orders > 0
                    ? $member->total_sales / $member->total_orders
                    : 0;

                return $member;
            })
            ->sortByDesc('total_sales')
            ->values();

        $summary = [
            'total_staff'   => $staff->count(),
            'total_sales'   => (float) $staff->sum('total_sales'),
            'total_orders'  => $staff->sum('total_orders'),
            'top_performer' => $staff->first(),
        ];

        return Inertia::render('Reports/Staff/Performance', [
            'filters' => compact('from', 'to'),
            'staff'   => $staff,
            'summary' => $summary,
        ]);
    }

    public function performanceExport(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $salesByWaiter = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->select('waiter_id',
                DB::raw('COUNT(*) as total_orders'),
                DB::raw('SUM(total_amount) as total_sales'))
            ->groupBy('waiter_id')
            ->get()
            ->keyBy('waiter_id');

        $staff = Staff::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('status', 'active')
            ->select('id', 'name', 'designation', 'employee_code')
            ->get()
            ->map(function ($member) use ($salesByWaiter) {
                $stats = $salesByWaiter->get($member->id);
                $member->total_orders = $stats->total_orders ?? 0;
                $member->total_sales  = (float) ($stats->total_sales ?? 0);
                $member->avg_order_value = $member->total_orders > 0
                    ? $member->total_sales / $member->total_orders : 0;
                return $member;
            })
            ->sortByDesc('total_sales')
            ->values();

        $filename = 'staff_performance_' . Carbon::now()->format('Ymd_His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($staff) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Code', 'Name', 'Designation', 'Orders', 'Total Sales', 'Avg Order']);

            foreach ($staff as $s) {
                fputcsv($file, [
                    $s->employee_code,
                    $s->name,
                    $s->designation,
                    $s->total_orders,
                    $s->total_sales,
                    round($s->avg_order_value, 2),
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function attendance(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $request->validate(['month' => 'nullable|date_format:Y-m']);
        $month = $request->input('month', Carbon::now()->format('Y-m'));

        $year  = Carbon::parse($month)->year;
        $mon   = Carbon::parse($month)->month;

    
        $attendanceByStaff = DB::table('attendances')
            ->whereYear('attendance_date', $year)
            ->whereMonth('attendance_date', $mon)
            ->select(
                'staff_id',
                DB::raw("SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present"),
                DB::raw("SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent"),
                DB::raw("SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late"),
                DB::raw("SUM(CASE WHEN status = 'leave' THEN 1 ELSE 0 END) as `leave`")
            )
            ->groupBy('staff_id')
            ->get()
            ->keyBy('staff_id');

        $staff = Staff::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('status', 'active')
            ->select('id', 'name', 'designation', 'employee_code')
            ->get()
            ->map(function ($member) use ($attendanceByStaff) {
                $a = $attendanceByStaff->get($member->id);

                $member->present    = (int) ($a->present ?? 0);
                $member->absent     = (int) ($a->absent ?? 0);
                $member->late       = (int) ($a->late ?? 0);
                $member->leave      = (int) ($a->leave ?? 0);
                $member->total_days = $member->present + $member->absent + $member->late + $member->leave;

                return $member;
            });

        return Inertia::render('Reports/Staff/Attendance', [
            'filters' => compact('month'),
            'staff'   => $staff,
        ]);
    }

    public function attendanceExport(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $request->validate(['month' => 'nullable|date_format:Y-m']);
        $month = $request->input('month', Carbon::now()->format('Y-m'));

        $year = Carbon::parse($month)->year;
        $mon  = Carbon::parse($month)->month;

        $attendanceByStaff = DB::table('attendances')
            ->whereYear('attendance_date', $year)
            ->whereMonth('attendance_date', $mon)
            ->select(
                'staff_id',
                DB::raw("SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present"),
                DB::raw("SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent"),
                DB::raw("SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late"),
                DB::raw("SUM(CASE WHEN status = 'leave' THEN 1 ELSE 0 END) as `leave`")
            )
            ->groupBy('staff_id')
            ->get()
            ->keyBy('staff_id');

        $staff = Staff::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('status', 'active')
            ->select('id', 'name', 'designation', 'employee_code')
            ->get()
            ->map(function ($member) use ($attendanceByStaff) {
                $a = $attendanceByStaff->get($member->id);
                $member->present = (int) ($a->present ?? 0);
                $member->absent  = (int) ($a->absent ?? 0);
                $member->late    = (int) ($a->late ?? 0);
                $member->leave   = (int) ($a->leave ?? 0);
                return $member;
            });

        $filename = 'staff_attendance_' . $month . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($staff) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Code', 'Name', 'Designation', 'Present', 'Absent', 'Late', 'Leave']);

            foreach ($staff as $s) {
                fputcsv($file, [
                    $s->employee_code,
                    $s->name,
                    $s->designation,
                    $s->present,
                    $s->absent,
                    $s->late,
                    $s->leave,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}