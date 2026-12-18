<?php

namespace App\Services\Analytics;

use App\Models\Inventory\Item;
use App\Models\Delivery\Delivery;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class SmartInsightService
{
  
    public function getDashboardInsights(?int $branchId): array
    {
        if (!$branchId) {
            return [];
        }

        $insights = [];
        $last30Days = Carbon::now()->subDays(30);

     
        $lowStockItems = Item::select('items.id', 'items.name', 'items.sku', 'items.reorder_level')
            ->selectRaw('COALESCE(SUM(inventory_batches.quantity), 0) as current_stock')
            ->leftJoin('inventory_batches', 'items.id', '=', 'inventory_batches.item_id')
            ->where('items.branch_id', $branchId)
            ->where('items.is_active', true)
            ->where('items.reorder_level', '>', 0)
            ->groupBy('items.id', 'items.name', 'items.sku', 'items.reorder_level')
            ->havingRaw('current_stock <= items.reorder_level')
            ->limit(2)
            ->get();

        foreach ($lowStockItems as $item) {
            $insights[] = [
                'type' => 'warning',
                'icon' => 'AlertTriangle',
                'title' => 'Low Stock Alert',
                'message' => "\"{$item->name}\" stock ({$item->current_stock}) is at or below reorder level ({$item->reorder_level}).",
                'action_text' => 'View Inventory',
                'action_link' => route('inventory.items.index'),
            ];
        }

   
        $highWastage = DB::table('wastages')
            ->join('items', 'wastages.item_id', '=', 'items.id')
            ->where('wastages.branch_id', $branchId)
            ->where('wastages.created_at', '>=', $last30Days)
            ->select('items.name', DB::raw('SUM(wastages.cost) as total_cost'))
            ->groupBy('items.id', 'items.name')
            ->orderByDesc('total_cost')
            ->first();

        if ($highWastage && $highWastage->total_cost > 500) { 
            $insights[] = [
                'type' => 'danger',
                'icon' => 'Trash2',
                'title' => 'High Wastage Detected',
                'message' => "\"{$highWastage->name}\" has caused Rs. " . number_format($highWastage->total_cost, 2) . " in wastage this month.",
                'action_text' => 'View Wastage Report',
                'action_link' => route('reports.inventory.wastage'),
            ];
        }


        $topWaiterStats = DB::table('orders')
            ->join('staff', 'orders.waiter_id', '=', 'staff.id')
            ->where('orders.branch_id', $branchId)
            ->where('orders.status', 'paid')
            ->where('orders.created_at', '>=', $last30Days)
            ->select('staff.name', DB::raw('COUNT(orders.id) as total_orders'), DB::raw('SUM(orders.total_amount) as total_sales'))
            ->groupBy('staff.id', 'staff.name')
            ->orderByDesc('total_sales')
            ->first();

        if ($topWaiterStats && $topWaiterStats->total_sales > 0) {
            $insights[] = [
                'type' => 'success',
                'icon' => 'TrendingUp',
                'title' => 'Top Performer',
                'message' => "{$topWaiterStats->name} generated the highest revenue (Rs. " . number_format($topWaiterStats->total_sales, 2) . ") in the last 30 days.",
                'action_text' => 'View Staff Reports',
                'action_link' => route('reports.staff.performance'),
            ];
        }

       
        $pendingDeliveries = Delivery::whereHas('order', function($q) use ($branchId) {
            $q->where('branch_id', $branchId);
        })->whereIn('status', ['pending', 'assigned', 'on_way'])->count();

        if ($pendingDeliveries > 3) {
            $insights[] = [
                'type' => 'info',
                'icon' => 'Truck',
                'title' => 'Active Deliveries',
                'message' => "You have {$pendingDeliveries} active deliveries. Ensure riders are assigned promptly.",
                'action_text' => 'Manage Deliveries',
                'action_link' => route('delivery.deliveries.index'),
            ];
        }

   
        shuffle($insights);
        return array_slice($insights, 0, 4);
    }
}