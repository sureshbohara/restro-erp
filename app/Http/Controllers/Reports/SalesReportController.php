<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Order\Order;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SalesReportController extends Controller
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

    public function index(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $summary = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->selectRaw("
                COUNT(*) as total_orders,
                SUM(total_amount) as total_revenue,
                AVG(total_amount) as avg_order_value,
                SUM(CASE WHEN order_type = 'dine_in' THEN 1 ELSE 0 END) as dine_in_count,
                SUM(CASE WHEN order_type = 'takeaway' THEN 1 ELSE 0 END) as takeaway_count,
                SUM(CASE WHEN order_type = 'delivery' THEN 1 ELSE 0 END) as delivery_count,
                SUM(CASE WHEN order_type = 'online' THEN 1 ELSE 0 END) as online_count
            ")
            ->first();

        $dailySales = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->selectRaw('DATE(created_at) as date, COUNT(*) as orders, SUM(total_amount) as revenue')
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return Inertia::render('Reports/Sales/Index', [
            'filters'    => compact('from', 'to'),
            'summary'    => $summary,
            'dailySales' => $dailySales,
        ]);
    }

    public function daily(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        $request->validate(['date' => 'nullable|date']);
        $date = $request->input('date', Carbon::today()->format('Y-m-d'));

        $orders = Order::with(['customer', 'waiter'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereDate('created_at', $date)
            ->where('status', 'paid')
            ->orderBy('created_at', 'desc')
            ->get();

        $totals = $orders->reduce(function ($carry, $order) {
            $carry['count']++;
            $carry['revenue'] += $order->total_amount;
            return $carry;
        }, ['count' => 0, 'revenue' => 0]);

        return Inertia::render('Reports/Sales/Daily', [
            'filters' => compact('date'),
            'orders'  => $orders,
            'totals'  => $totals,
        ]);
    }

    public function itemWise(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $items = DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('menu_items', 'menu_items.id', '=', 'order_items.menu_item_id')
            ->when($branchId, fn($q) => $q->where('orders.branch_id', $branchId))
            ->whereBetween('orders.created_at', [$from, $to])
            ->where('orders.status', 'paid')
            ->select(
                'menu_items.name',
                'menu_items.sku',
                DB::raw('SUM(order_items.quantity) as total_qty'),
                DB::raw('SUM(order_items.total_price) as total_revenue'),
                DB::raw('COUNT(DISTINCT orders.id) as order_count')
            )
            ->groupBy('menu_items.id', 'menu_items.name', 'menu_items.sku')
            ->orderByDesc('total_revenue')
            ->get();

        return Inertia::render('Reports/Sales/ItemWise', [
            'filters' => compact('from', 'to'),
            'items'   => $items,
        ]);
    }

    public function waiterWise(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $waiters = DB::table('orders')
            ->leftJoin('staff', 'staff.id', '=', 'orders.waiter_id')
            ->when($branchId, fn($q) => $q->where('orders.branch_id', $branchId))
            ->whereBetween('orders.created_at', [$from, $to])
            ->where('orders.status', 'paid')
            ->select(
                'staff.name as waiter_name',
                'staff.designation',
                DB::raw('COUNT(orders.id) as total_orders'),
                DB::raw('SUM(orders.total_amount) as total_sales'),
                DB::raw('AVG(orders.total_amount) as avg_order_value')
            )
            ->groupBy('staff.id', 'staff.name', 'staff.designation')
            ->orderByDesc('total_sales')
            ->get();

        return Inertia::render('Reports/Sales/WaiterWise', [
            'filters' => compact('from', 'to'),
            'waiters' => $waiters,
        ]);
    }

  
    public function discount(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $orders = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->where('discount_amount', '>', 0)
            ->with(['customer:id,name,phone', 'waiter:id,name'])
            ->orderByDesc('discount_amount')
            ->get();

        $totalSales = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->sum('total_amount');

        $totalDiscount = $orders->sum('discount_amount');

        $summary = [
            'total_discount'      => (float) $totalDiscount,
            'total_orders'        => $orders->count(),
            'avg_discount'        => $orders->count() > 0 ? (float) $orders->avg('discount_amount') : 0,
            'discount_percentage' => $totalSales > 0 ? round(($totalDiscount / $totalSales) * 100, 2) : 0,
            'max_discount'        => (float) $orders->max('discount_amount'),
        ];

        return Inertia::render('Reports/Sales/Discount', [
            'filters' => compact('from', 'to'),
            'orders'  => $orders,
            'summary' => $summary,
        ]);
    }

    public function discountExport(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $orders = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->where('discount_amount', '>', 0)
            ->with(['customer:id,name', 'waiter:id,name'])
            ->orderByDesc('discount_amount')
            ->get();

        $filename = 'discount_report_' . Carbon::now()->format('Ymd_His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($orders) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Order No', 'Date', 'Customer', 'Waiter', 'Total', 'Discount', 'Status']);

            foreach ($orders as $order) {
                fputcsv($file, [
                    $order->order_no,
                    $order->created_at->format('Y-m-d H:i'),
                    $order->customer?->name ?? 'Walk-in',
                    $order->waiter?->name ?? 'N/A',
                    $order->total_amount,
                    $order->discount_amount,
                    $order->status,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

   
    public function customer(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $customers = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->whereNotNull('customer_id')
            ->with('customer:id,name,phone,email')
            ->select(
                'customer_id',
                DB::raw('COUNT(*) as total_orders'),
                DB::raw('SUM(total_amount) as total_spent'),
                DB::raw('AVG(total_amount) as avg_order_value'),
                DB::raw('MAX(created_at) as last_order_date')
            )
            ->groupBy('customer_id')
            ->orderByDesc('total_spent')
            ->get();

        $customerIds = $customers->pluck('customer_id');

        $returningIds = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('status', 'paid')
            ->where('created_at', '<', $from)
            ->whereIn('customer_id', $customerIds)
            ->distinct()
            ->pluck('customer_id');

        $summary = [
            'total_customers'     => $customers->count(),
            'new_customers'       => $customerIds->diff($returningIds)->count(),
            'returning_customers' => $returningIds->count(),
            'total_spent'         => (float) $customers->sum('total_spent'),
            'avg_spent'           => $customers->count() > 0 ? (float) $customers->avg('total_spent') : 0,
            'top_customer'        => $customers->first(),
        ];

        return Inertia::render('Reports/Sales/Customer', [
            'filters'   => compact('from', 'to'),
            'customers' => $customers,
            'summary'   => $summary,
        ]);
    }

    public function customerExport(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $customers = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->whereNotNull('customer_id')
            ->with('customer:id,name,phone,email')
            ->select(
                'customer_id',
                DB::raw('COUNT(*) as total_orders'),
                DB::raw('SUM(total_amount) as total_spent'),
                DB::raw('AVG(total_amount) as avg_order_value'),
                DB::raw('MAX(created_at) as last_order_date')
            )
            ->groupBy('customer_id')
            ->orderByDesc('total_spent')
            ->get();

        $filename = 'customer_report_' . Carbon::now()->format('Ymd_His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($customers) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Customer', 'Phone', 'Email', 'Orders', 'Total Spent', 'Avg Order', 'Last Order']);

            foreach ($customers as $c) {
                fputcsv($file, [
                    $c->customer?->name ?? 'N/A',
                    $c->customer?->phone ?? '',
                    $c->customer?->email ?? '',
                    $c->total_orders,
                    $c->total_spent,
                    round($c->avg_order_value, 2),
                    $c->last_order_date,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function hourly(Request $request){
    $branchId = auth()->user()->staff?->branch_id;
    [$from, $to] = $this->dateRange($request);
    $orders = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
        ->whereBetween('created_at', [$from, $to])
        ->where('status', 'paid')
        ->select('created_at', 'total_amount')
        ->get();

    $grouped = $orders->groupBy(function ($order) {
        return $order->created_at->format('G'); 
    })->map(function ($group) {
        return [
            'orders'  => $group->count(),
            'revenue' => (float) $group->sum('total_amount'),
        ];
    });
    $filled = collect(range(0, 23))->map(function ($h) use ($grouped) {
        $row = $grouped->get($h);

        return [
            'hour'    => $h,
            'label'   => Carbon::createFromTime($h)->format('h A'),
            'orders'  => $row['orders'] ?? 0,
            'revenue' => $row['revenue'] ?? 0,
        ];
    });
    $peak = $filled->sortByDesc('revenue')->first();
    return Inertia::render('Reports/Sales/Hourly', [
        'filters' => compact('from', 'to'),
        'hourly'  => $filled->values(),
        'summary' => [
            'peak_hour'     => $peak['label'] ?? null,
            'peak_revenue'  => $peak['revenue'] ?? 0,
            'total_revenue' => $filled->sum('revenue'),
            'total_orders'  => $filled->sum('orders'),
        ],
    ]);
}

    public function export(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $orders = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->with(['customer', 'waiter'])
            ->orderBy('created_at')
            ->get();

        $filename = 'sales_report_' . Carbon::now()->format('Ymd_His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($orders) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Order No', 'Date', 'Customer', 'Waiter', 'Type', 'Discount', 'Amount', 'Status']);

            foreach ($orders as $order) {
                fputcsv($file, [
                    $order->order_no,
                    $order->created_at->format('Y-m-d H:i'),
                    $order->customer?->name ?? 'Walk-in',
                    $order->waiter?->name ?? 'N/A',
                    $order->order_type,
                    $order->discount_amount ?? 0,
                    $order->total_amount,
                    $order->status,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}