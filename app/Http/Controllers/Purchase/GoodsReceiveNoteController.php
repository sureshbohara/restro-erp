<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use App\Http\Requests\Purchase\GoodsReceiveNoteRequest;
use App\Models\Inventory\Store;
use App\Models\Purchase\GoodsReceiveNote;
use App\Models\Purchase\PurchaseOrder;
use App\Services\Purchase\GoodsReceiveNoteService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GoodsReceiveNoteController extends Controller
{
    public function __construct(protected GoodsReceiveNoteService $service)
    {
    }

    public function index(Request $request): Response
    {
        $grns = $this->service->getAll($request->all());

        $formatted = $grns->getCollection()->map(function ($grn) {
            return [
                'id'             => $grn->id,
                'grn_number'     => $grn->grn_number,
                'receive_date'   => $grn->receive_date,
                'challan_number' => $grn->challan_number,
                'status'         => $grn->status,
                'purchase_order' => [
                    'id'        => $grn->purchaseOrder?->id,
                    'po_number' => $grn->purchaseOrder?->po_number,
                ],
                'store' => [
                    'id'   => $grn->store?->id,
                    'name' => $grn->store?->name,
                ],
            ];
        });

        return Inertia::render('Purchase/Grns/Index', [
            'grns' => [
                'data'         => $formatted,
                'links'        => $grns->linkCollection()->toArray(),
                'total'        => $grns->total(),
                'current_page' => $grns->currentPage(),
                'last_page'    => $grns->lastPage(),
                'from'         => $grns->firstItem(),
                'to'           => $grns->lastItem(),
            ],
            'filters' => $request->only(['search', 'status', 'store_id']),
            'stores'  => Store::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
        ]);
    }

    public function create(Request $request): Response
    {
        $purchaseOrder = null;

        if ($request->query('purchase_order_id')) {
            $purchaseOrder = PurchaseOrder::with(['items.item', 'supplier'])
                ->where('id', $request->query('purchase_order_id'))
                ->whereIn('status', ['approved', 'partial'])
                ->firstOrFail();
        }

        $purchaseOrders = PurchaseOrder::with('supplier')
            ->whereIn('status', ['approved', 'partial'])
            ->orderByDesc('order_date')
            ->get()
            ->map(function ($po) {
                return [
                    'id'        => $po->id,
                    'po_number' => $po->po_number,
                    'supplier'  => $po->supplier?->name ?? 'Unknown',
                ];
            });

        return Inertia::render('Purchase/Grns/Form', [
            'purchaseOrder'  => $purchaseOrder,
            'purchaseOrders' => $purchaseOrders,
            'stores'         => Store::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
        ]);
    }

    public function store(GoodsReceiveNoteRequest $request)
    {
        $grn = $this->service->createGrn($request->validated());

        return redirect()
            ->route('purchase.grns.show', $grn->id)
            ->with('success', 'GRN created successfully.');
    }

    public function show(GoodsReceiveNote $grn): Response
    {
        $grn->load([
            'items.poItem.item',
            'purchaseOrder.supplier',
            'store',
            'receiver',
        ]);

        return Inertia::render('Purchase/Grns/Show', [
            'grn' => $grn,
        ]);
    }

    public function approve(GoodsReceiveNote $grn)
    {
        $this->service->approveGrn($grn);

        return back()->with('success', 'GRN approved successfully.');
    }

    public function post(GoodsReceiveNote $grn)
    {
        $this->service->postGrn($grn);

        return back()->with('success', 'GRN posted and stock updated successfully.');
    }
}