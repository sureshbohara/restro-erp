<?php

namespace App\Http\Controllers;

use App\Models\Order\Order;
use App\Models\CRM\Customer;
use App\Models\Billing\Invoice;
use App\Models\Staff\Staff;
use App\Models\Menu\MenuItem;
use App\Models\Table\Table;
use App\Models\Delivery\Delivery;
use App\Models\Kitchen\KitchenOrder;
use Illuminate\Http\Request;

class GlobalSearchController extends Controller
{
   
    public function search(Request $request)
    {
        $query = trim($request->input('q', ''));

        if (strlen($query) < 2) {
            return response()->json(['data' => []]);
        }

        $branchId = auth()->user()->staff?->branch_id;
        $limit = 5;

        $results = [];

 
        $orders = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where(function ($q) use ($query) {
                $q->where('order_no', 'like', "%{$query}%")
                  ->orWhereHas('customer', fn($cq) => $cq->where('name', 'like', "%{$query}%"));
            })
            ->with(['customer:id,name', 'waiter:id,name'])
            ->latest()
            ->limit($limit)
            ->get()
            ->map(fn ($order) => [
                'id' => $order->id,
                'title' => $order->order_no,
                'subtitle' => $order->customer?->name . ' • ' . ucfirst($order->status) . ' • ' . $order->total_amount,
                'url' => route('order.orders.show', $order->id),
                'category' => 'order',
            ]);

        if ($orders->isNotEmpty()) {
            $results['orders'] = $orders->values();
        }

 
        $customers = Customer::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_active', true)
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('phone', 'like', "%{$query}%")
                  ->orWhere('email', 'like', "%{$query}%");
            })
            ->limit($limit)
            ->get()
            ->map(fn ($customer) => [
                'id' => $customer->id,
                'title' => $customer->name,
                'subtitle' => $customer->phone . ($customer->email ? ' • ' . $customer->email : ''),
                'url' => route('crm.customers.show', $customer->id),
                'category' => 'customer',
            ]);

        if ($customers->isNotEmpty()) {
            $results['customers'] = $customers->values();
        }


        $invoices = Invoice::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('invoice_no', 'like', "%{$query}%")
            ->limit($limit)
            ->get()
            ->map(fn ($invoice) => [
                'id' => $invoice->id,
                'title' => $invoice->invoice_no,
                'subtitle' => $invoice->invoice_date . ' • ' . ucfirst($invoice->status) . ' • ' . $invoice->total_amount,
                'url' => route('billing.invoices.show', $invoice->id),
                'category' => 'invoice',
            ]);

        if ($invoices->isNotEmpty()) {
            $results['invoices'] = $invoices->values();
        }

  
        $staff = Staff::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('status', 'active')
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('employee_code', 'like', "%{$query}%")
                  ->orWhere('phone', 'like', "%{$query}%");
            })
            ->limit($limit)
            ->get()
            ->map(fn ($member) => [
                'id' => $member->id,
                'title' => $member->name,
                'subtitle' => ucfirst($member->designation) . ' • ' . $member->employee_code,
                'url' => route('staff.staff.show', $member->id),
                'category' => 'employee',
            ]);

        if ($staff->isNotEmpty()) {
            $results['employees'] = $staff->values();
        }


        $menuItems = MenuItem::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_active', true)
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('sku', 'like', "%{$query}%");
            })
            ->with('category:id,name')
            ->limit($limit)
            ->get()
            ->map(fn ($item) => [
                'id' => $item->id,
                'title' => $item->name,
                'subtitle' => ($item->category?->name ?? 'No Category') . ' • Rs. ' . $item->price,
                'url' => route('menu.items.show', $item->id),
                'category' => 'menu',
            ]);

        if ($menuItems->isNotEmpty()) {
            $results['menu_items'] = $menuItems->values();
        }


        $tables = Table::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_virtual', false)
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('code', 'like', "%{$query}%");
            })
            ->limit($limit)
            ->get()
            ->map(fn ($table) => [
                'id' => $table->id,
                'title' => $table->name,
                'subtitle' => ($table->code ?? '') . ' • ' . ucfirst($table->status) . ' • ' . $table->capacity . ' seats',
                'url' => route('table.tables.live-status'),
                'category' => 'table',
            ]);

        if ($tables->isNotEmpty()) {
            $results['tables'] = $tables->values();
        }

     
        $kots = KitchenOrder::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('kot_no', 'like', "%{$query}%")
            ->with('order:id,order_no')
            ->limit($limit)
            ->get()
            ->map(fn ($kot) => [
                'id' => $kot->id,
                'title' => $kot->kot_no,
                'subtitle' => $kot->order?->order_no . ' • ' . ucfirst($kot->status),
                'url' => route('kitchen.kitchen-orders.show', $kot->id),
                'category' => 'kitchen',
            ]);

        if ($kots->isNotEmpty()) {
            $results['kitchen_orders'] = $kots->values();
        }


        $deliveries = Delivery::when($branchId, fn($q) => $q->whereHas('order', fn($oq) => $oq->where('branch_id', $branchId)))
            ->where(function ($q) use ($query) {
                $q->where('receiver_name', 'like', "%{$query}%")
                  ->orWhere('receiver_phone', 'like', "%{$query}%")
                  ->orWhereHas('order', fn($oq) => $oq->where('order_no', 'like', "%{$query}%"));
            })
            ->with('order:id,order_no')
            ->limit($limit)
            ->get()
            ->map(fn ($delivery) => [
                'id' => $delivery->id,
                'title' => $delivery->receiver_name ?? 'Delivery #' . $delivery->id,
                'subtitle' => $delivery->order?->order_no . ' • ' . ucfirst($delivery->status) . ' • ' . $delivery->receiver_phone,
                'url' => route('delivery.deliveries.show', $delivery->id),
                'category' => 'delivery',
            ]);

        if ($deliveries->isNotEmpty()) {
            $results['deliveries'] = $deliveries->values();
        }

        return response()->json(['data' => $results]);
    }
}