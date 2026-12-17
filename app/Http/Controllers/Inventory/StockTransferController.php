<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\StockTransferRequest;
use App\Models\Inventory\Item;
use App\Models\Inventory\StockTransfer;
use App\Models\Inventory\Store;
use App\Services\Inventory\StockTransferService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StockTransferController extends Controller
{
    public function __construct(protected StockTransferService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Inventory/StockTransfers/Index', [
            'transfers' => $this->service->getAll($request->all()),
            'filters'   => $request->only(['search', 'status', 'from_store_id', 'to_store_id']),
            'stores'    => Store::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
            'items'     => Item::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'sku', 'average_cost']),
        ]);
    }

    public function show(StockTransfer $stockTransfer): Response
    {
        $stockTransfer->load(['items.item', 'fromStore', 'toStore', 'creator']);

        return Inertia::render('Inventory/StockTransfers/Show', [
            'transfer' => $stockTransfer,
        ]);
    }

    public function store(StockTransferRequest $request)
    {
        $transfer = $this->service->createTransfer($request->validated());

        return redirect()
            ->route('inventory.stock-transfers.index')
            ->with('success', 'Stock transfer created successfully.');
    }

    public function update(StockTransferRequest $request, StockTransfer $stockTransfer)
    {
        if ($stockTransfer->status !== 'draft') {
            return back()->with('error', 'Only draft transfers can be updated.');
        }

        $this->service->updateTransfer($stockTransfer, $request->validated());

        return redirect()
            ->route('inventory.stock-transfers.index')
            ->with('success', 'Stock transfer updated successfully.');
    }

    public function send(StockTransfer $stockTransfer)
    {
        $this->service->sendTransfer($stockTransfer);
        
        return back()->with('success', 'Stock transfer sent successfully.');
    }

    public function receive(Request $request, StockTransfer $stockTransfer)
    {
        $request->validate([
            'items'            => 'required|array',
            'items.*.item_id'  => 'required|exists:items,id',
            'items.*.quantity' => 'required|numeric|min:0',
        ]);

        $this->service->receiveTransfer($stockTransfer, $request->items);
        
        return back()->with('success', 'Stock transfer received successfully.');
    }
}