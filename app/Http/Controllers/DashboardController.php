<?php

namespace App\Http\Controllers;

use App\Models\Order\Order;
use App\Models\Kitchen\KitchenOrder;
use App\Models\Table\Table;
use App\Models\Delivery\Delivery;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $today = Carbon::today();
        $branchId = auth()->user()->staff?->branch_id;

        // ───  Today's Order Stats ─────────────────────
        $todayStats = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereDate('created_at', $today)
            ->selectRaw("
                COUNT(*) as total_orders,
                SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as total_sales,
                SUM(CASE WHEN status IN ('draft', 'hold', 'confirmed', 'in_kitchen', 'ready', 'served', 'billed') THEN 1 ELSE 0 END) as active_orders,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_orders
            ")
            ->first();

        // ───  Table Stats ─────────────────────────────
        $tableStats = Table::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_virtual', false)
            ->selectRaw("
                COUNT(*) as total_tables,
                SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied
            ")
            ->first();

        // ───  Kitchen Stats ───────────────────────────
        $activeKots = KitchenOrder::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereIn('status', ['pending', 'preparing', 'ready'])
            ->count();

        $overdueKots = KitchenOrder::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereIn('status', ['pending', 'preparing'])
            ->get()
            ->filter(fn($kot) => $kot->created_at->diffInMinutes(now()) > $kot->estimated_minutes)
            ->count();

        // ───  Delivery Stats ──────────────────────────
        $deliveredToday = Delivery::when($branchId, fn($q) => $q->whereHas('order', fn($oq) => $oq->where('branch_id', $branchId)))
            ->where('status', 'delivered')
            ->whereDate('delivered_at', $today)
            ->count();

        // ───  Recent Orders ───────────────────────────
        $recentOrders = Order::with(['customer', 'waiter'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->latest()
            ->take(8)
            ->get(['id', 'order_no', 'customer_id', 'waiter_id', 'order_type', 'total_amount', 'status', 'created_at']);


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
            ],
            'recentOrders' => $recentOrders,
        ]);
    }
}