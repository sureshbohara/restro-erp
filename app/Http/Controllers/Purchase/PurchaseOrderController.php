<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use App\Http\Requests\Purchase\PurchaseOrderRequest;
use App\Models\Inventory\Store;
use App\Models\Inventory\Item;
use App\Models\Master\TaxRate; 
use App\Models\Purchase\PurchaseOrder;
use App\Models\Purchase\Supplier;
use App\Services\Purchase\PurchaseOrderService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PurchaseOrderController extends Controller
{
    public function __construct(protected PurchaseOrderService $service)
    {
    }

    public function index(Request $request): Response
    {
        $purchaseOrders = $this->service->getAll($request->all());

        $formatted = $purchaseOrders->getCollection()->map(fn($po) => [
            'id'                     => $po->id,
            'po_number'              => $po->po_number,
            'order_date'             => $po->order_date,
            'expected_delivery_date' => $po->expected_delivery_date,
            'total_amount'           => $po->total_amount,
            'status'                 => $po->status,
            'supplier'               => [
                'id'   => $po->supplier?->id,
                'name' => $po->supplier?->name,
            ],
        ]);

        return Inertia::render('Purchase/PurchaseOrders/Index', [
            'purchaseOrders' => [
                'data'         => $formatted,
                'links'        => $purchaseOrders->linkCollection()->toArray(),
                'total'        => $purchaseOrders->total(),
                'current_page' => $purchaseOrders->currentPage(),
                'last_page'    => $purchaseOrders->lastPage(),
                'from'         => $purchaseOrders->firstItem(),
                'to'           => $purchaseOrders->lastItem(),
            ],
            'filters'   => $request->only(['search', 'branch_id', 'supplier_id', 'status']),
            'suppliers' => Supplier::where('status', true)
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Purchase/PurchaseOrders/Form', [
            'purchaseOrder' => null,
            'suppliers'     => Supplier::where('status', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'items'         => Item::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'sku', 'average_cost']),
            // ⭐ NEW: Fetch active tax rates for dropdown
            'taxRates'      => TaxRate::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'rate', 'type']),
        ]);
    }

    public function store(PurchaseOrderRequest $request)
    {
        $order = $this->service->createOrder($request->validated());

        return redirect()
            ->route('purchase.purchase-orders.show', $order->id)
            ->with('success', 'Purchase order created successfully.');
    }

    public function show(PurchaseOrder $purchaseOrder): Response
    {
        $purchaseOrder->load([
            'items.item',
            'supplier',
            'branch',
            'approver',
            'grns.items.poItem.item',
        ]);

        return Inertia::render('Purchase/PurchaseOrders/Show', [
            'purchaseOrder' => $purchaseOrder,
        ]);
    }

    public function edit(PurchaseOrder $purchaseOrder): Response
    {
        if ($purchaseOrder->status !== 'draft') {
            return redirect()
                ->route('purchase.purchase-orders.show', $purchaseOrder->id)
                ->with('error', 'Only draft orders can be edited.');
        }

        $purchaseOrder->load(['items.item']);

        return Inertia::render('Purchase/PurchaseOrders/Form', [
            'purchaseOrder' => $purchaseOrder,
            'suppliers'     => Supplier::where('status', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'items'         => Item::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'sku', 'average_cost']),
            'taxRates'      => TaxRate::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'rate', 'type']),
        ]);
    }

    public function update(PurchaseOrderRequest $request, PurchaseOrder $purchaseOrder){
        if ($purchaseOrder->status !== 'draft') {
            return back()->with('error', 'Only draft orders can be updated.');
        }
        $this->service->updateOrder($purchaseOrder, $request->validated());
        return redirect()
            ->route('purchase.purchase-orders.show', $purchaseOrder->id)
            ->with('success', 'Purchase order updated successfully.');
    }

    public function approve(PurchaseOrder $purchaseOrder){
        $this->service->approveOrder($purchaseOrder);
        return back()->with('success', 'Purchase order approved successfully.');
    }

    public function cancel(PurchaseOrder $purchaseOrder){
        $this->service->cancelOrder($purchaseOrder);
        return back()->with('success', 'Purchase order cancelled successfully.');
    }

    public function receive(Request $request, PurchaseOrder $purchaseOrder){
        $request->validate([
            'store_id'            => 'required|exists:stores,id',
            'items'               => 'required|array',
            'items.*.item_id'     => 'required|exists:items,id',
            'items.*.quantity'    => 'required|numeric|min:0.001',
            'items.*.expiry_date' => 'nullable|date|after:today',
        ]);

        $this->service->receiveOrder(
            $purchaseOrder,
            (int) $request->store_id,
            $request->items
        );

        return back()->with('success', 'Purchase order received successfully.');
    }
}