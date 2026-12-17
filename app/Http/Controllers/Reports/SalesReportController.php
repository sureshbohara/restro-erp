<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Order\Order;
use App\Models\Order\OrderItem;
use App\Models\Menu\MenuItem;
use App\Models\Staff\Staff;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SalesReportController extends Controller
{
  
    public function index(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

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
            'filters' => compact('from', 'to'),
            'summary' => $summary,
            'dailySales' => $dailySales,
        ]);
    }

  
    public function daily(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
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
            'orders' => $orders,
            'totals' => $totals,
        ]);
    }

  
    public function itemWise(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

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
            'items' => $items,
        ]);
    }

  
    public function waiterWise(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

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

  
    public function export(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

        $orders = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->with(['customer', 'waiter'])
            ->orderBy('created_at')
            ->get();

        $filename = 'sales_report_' . Carbon::now()->format('Ymd_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($orders) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Order No', 'Date', 'Customer', 'Waiter', 'Type', 'Amount', 'Status']);

            foreach ($orders as $order) {
                fputcsv($file, [
                    $order->order_no,
                    $order->created_at->format('Y-m-d H:i'),
                    $order->customer?->name ?? 'Walk-in',
                    $order->waiter?->name ?? 'N/A',
                    $order->order_type,
                    $order->total_amount,
                    $order->status,
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}