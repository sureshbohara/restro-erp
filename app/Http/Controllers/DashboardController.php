<?php

namespace App\Http\Controllers;

use App\Models\Order\Order;
use App\Models\Kitchen\KitchenOrder;
use App\Models\Table\Table;
use App\Models\Delivery\Delivery;
use App\Services\Analytics\SmartInsightService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request, SmartInsightService $insightService)
    {
        $today = Carbon::today();
        $branchId = auth()->user()->staff?->branch_id ?? 1;
        $last7Days = Carbon::now()->subDays(7);


        $todayStats = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereDate('created_at', $today)
            ->selectRaw("
                COUNT(*) as total_orders,
                SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as total_sales,
                SUM(CASE WHEN status IN ('draft', 'hold', 'confirmed', 'in_kitchen', 'ready', 'served', 'billed') THEN 1 ELSE 0 END) as active_orders,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_orders
            ")
            ->first();

 
        $tableStats = Table::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_virtual', false)
            ->selectRaw("
                COUNT(*) as total_tables,
                SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied
            ")
            ->first();


        $activeKots = KitchenOrder::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereIn('status', ['pending', 'preparing', 'ready'])
            ->count();

        $overdueKots = KitchenOrder::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereIn('status', ['pending', 'preparing'])
            ->get()
            ->filter(fn($kot) => $kot->created_at->diffInMinutes(now()) > ($kot->estimated_minutes ?? 15))
            ->count();

 
        $deliveredToday = Delivery::when($branchId, fn($q) => $q->whereHas('order', fn($oq) => $oq->where('branch_id', $branchId)))
            ->where('status', 'delivered')
            ->whereDate('delivered_at', $today)
            ->count();

   
        $recentOrders = Order::with(['customer', 'waiter'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->latest()
            ->take(8)
            ->get(['id', 'order_no', 'customer_id', 'waiter_id', 'order_type', 'total_amount', 'status', 'created_at']);
        

        $smartInsights = $insightService->getDashboardInsights($branchId);


        $salesTrend = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereIn('status', ['paid', 'served', 'billed', 'completed'])
            ->where('created_at', '>=', $last7Days)
            ->selectRaw('DATE(created_at) as date, SUM(total_amount) as total')
            ->groupBy('date')
            ->orderBy('date', 'asc')
            ->get()
            ->map(fn($item) => [
                'date' => Carbon::parse($item->date)->format('M d'),
                'sales' => (float) $item->total
            ]);

        $orderTypes = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereIn('status', ['paid', 'served', 'billed', 'completed'])
            ->where('created_at', '>=', $last7Days)
            ->selectRaw('COALESCE(order_type, "dine_in") as order_type, COUNT(*) as count')
            ->groupBy('order_type')
            ->get()
            ->map(fn($item) => [
                'name' => ucfirst(str_replace('_', ' ', $item->order_type)),
                'value' => (int) $item->count,
                'color' => match($item->order_type) {
                    'dine_in' => '#10b981',
                    'delivery' => '#3b82f6',
                    'online' => '#8b5cf6',
                    'takeaway' => '#f59e0b',
                    default => '#6b7280',
                }
            ]);

        return Inertia::render('Dashboard/Index', [
            'stats' => [
                'total_sales'      => (float) ($todayStats->total_sales ?? 0),
                'total_orders'     => (int) ($todayStats->total_orders ?? 0),
                'active_orders'    => (int) ($todayStats->active_orders ?? 0),
                'cancelled_orders' => (int) ($todayStats->cancelled_orders ?? 0),
                'total_tables'     => (int) ($tableStats->total_tables ?? 0),
                'occupied_tables'  => (int) ($tableStats->occupied ?? 0),
                'active_kots'      => (int) ($activeKots ?? 0),
                'overdue_kots'     => (int) ($overdueKots ?? 0),
                'delivered_today'  => (int) ($deliveredToday ?? 0),
                'sales_trend'      => $salesTrend,
                'order_types'      => $orderTypes,
            ],
            'recentOrders'  => $recentOrders,
            'smartInsights' => $smartInsights, 
        ]);
    }
}