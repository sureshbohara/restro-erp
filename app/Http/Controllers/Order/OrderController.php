<?php

namespace App\Http\Controllers\Order;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\OrderRequest;
use App\Models\Order\Order;
use App\Models\Order\OrderItem;
use App\Models\Menu\MenuItem;
use App\Models\Master\PaymentMethod;
use App\Models\Master\TaxRate;
use App\Models\Staff\Staff;
use App\Models\Table\Table;
use App\Models\Delivery\DeliveryZone; 
use App\Services\Order\OrderService;

class OrderController extends Controller
{
    public function __construct(protected OrderService $service)
    {
    }

    public function index(Request $request): Response
    {
        $orders = Order::query()
            ->with(['customer', 'table', 'waiter', 'items.menuItem'])
            ->when($request->search, function ($q) use ($request) {
                $q->where('order_no', 'like', "%{$request->search}%");
            })
            ->when($request->status, function ($q) use ($request) {
                $q->where('status', $request->status);
            })
            ->when($request->branch_id, function ($q) use ($request) {
                $q->where('branch_id', $request->branch_id);
            })
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('Order/Orders/Index', [
            'orders'  => $orders,
            'filters' => $request->only(['search', 'status', 'branch_id']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Order/Orders/Create', [
            'menuItems'      => $this->getMenuItems(),
            'paymentMethods' => $this->getPaymentMethods(),
            'taxRates'       => $this->getTaxRates(),
            'branchId'       => auth()->user()->branch_id ?? 1,
            'waiters'        => $this->getWaiters(),
            'tables'         => $this->getTables(),
            'deliveryZones'  => $this->getDeliveryZones(),
        ]);
    }

    public function store(OrderRequest $request)
    {
        $order = $this->service->create($request->validated());

        return redirect()
            ->route('order.orders.show', $order->id)
            ->with('success', 'Order created successfully.');
    }

    public function show(Order $order): Response
    {
        $order->load([
            'items.menuItem',
            'items.variant',
            'items.modifiers.modifier',
            'customer',
            'table',
            'waiter',
        ]);

        return Inertia::render('Order/Orders/Show', [
            'order' => $order,
        ]);
    }

    public function update(OrderRequest $request, Order $order)
    {
        $this->service->update($order, $request->validated());

        return back()->with('success', 'Order updated successfully.');
    }

    public function destroy(Order $order)
    {
        if ($order->status !== 'cancelled') {
            $this->service->cancel($order, 'Deleted by user');
        } else {
            $order->delete();
        }

        return back()->with('success', 'Order removed successfully.');
    }

    public function hold(Order $order)
    {
        $this->service->hold($order);

        return back()->with('success', 'Order placed on hold.');
    }

    public function resume(Order $order)
    {
        $this->service->resume($order);

        return back()->with('success', 'Order resumed.');
    }

    public function confirm(Order $order)
    {
        $this->service->confirm($order);

        return back()->with('success', 'Order confirmed and sent to kitchen.');
    }


     public function complete(Order $order){
        $this->service->complete($order);
        return back()->with('success', 'Order marked as served. Table is ready for cleaning.');
    }


    


    public function cancel(Request $request, Order $order)
    {
        $request->validate([
            'cancellation_reason' => 'required|string|max:1000',
        ]);

        $this->service->cancel($order, $request->cancellation_reason);

        return back()->with('success', 'Order cancelled.');
    }

    public function voidItem(Request $request, OrderItem $item)
    {
        $request->validate([
            'void_reason' => 'required|string|max:1000',
        ]);

        $this->service->voidItem($item, $request->void_reason);

        return back()->with('success', 'Item voided successfully.');
    }



    private function getMenuItems(): array
    {
        return MenuItem::query()
            ->with(['category', 'variants', 'modifierGroups'])
            ->where('is_active', true)
            ->get()
            ->map(fn ($item) => [
                'id'        => $item->id,
                'name'      => $item->name,
                'sku'       => $item->sku,
                'price'     => $item->price,
                'is_veg'    => $item->is_veg,
                'category'  => $item->category
                    ? ['name' => $item->category->name]
                    : null,
                'image_url' => $item->image
                    ? asset('storage/' . $item->image)
                    : null,
            ])
            ->all();
    }

    private function getPaymentMethods(): array
    {
        return PaymentMethod::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'requires_reference'])
            ->map(fn ($m) => [
                'id'                 => $m->id,
                'code'               => $m->code,
                'name'               => $m->name,
                'requires_reference' => (bool) $m->requires_reference,
            ])
            ->values()
            ->all();
    }

    private function getTaxRates(): array
    {
        return TaxRate::query()
            ->whereIn('type', ['vat', 'service_charge'])
            ->where('is_active', true)
            ->get(['type', 'rate'])
            ->pluck('rate', 'type')
            ->toArray();
    }

    private function getWaiters(): array
    {
        return Staff::query()
            ->where('branch_id', auth()->user()->branch_id ?? 1)
            ->where('status', 'active')   
            ->whereIn('designation', ['waiter', 'cashier', 'manager']) 
            ->orderBy('name')
            ->get(['id', 'name', 'designation'])
            ->map(fn ($s) => [
                'id'          => $s->id,
                'name'        => $s->name,
                'designation' => $s->designation,
            ])
            ->all();
    }
    
    private function getTables(): array
    {
        return Table::query()
            ->where('branch_id', auth()->user()->branch_id ?? 1)
            ->orderBy('name')
            ->get(['id', 'name', 'status', 'capacity'])
            ->map(fn ($t) => [
                'id'       => $t->id,
                'name'     => $t->name,
                'status'   => $t->status,
                'capacity' => $t->capacity ?? 4,
            ])
            ->all();
    }


    private function getDeliveryZones(): array
    {
        return DeliveryZone::query()
            ->where('branch_id', auth()->user()->branch_id ?? 1)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'delivery_charge', 'estimated_minutes'])
            ->map(fn ($z) => [
                'id'                => $z->id,
                'name'              => $z->name,
                'delivery_charge'   => $z->delivery_charge,
                'estimated_minutes' => $z->estimated_minutes,
            ])
            ->all();
    }
}