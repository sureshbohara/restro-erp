<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\StockAdjustmentRequest;
use App\Models\Inventory\Item;
use App\Models\Inventory\StockAdjustment;
use App\Models\Inventory\Store;
use App\Services\Inventory\StockAdjustmentService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StockAdjustmentController extends Controller
{
    public function __construct(protected StockAdjustmentService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Inventory/StockAdjustments/Index', [
            'adjustments' => $this->service->getAll($request->all()),
            'filters'     => $request->only(['search', 'status', 'store_id']),
            'stores'      => Store::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
            'items'       => Item::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'sku']),
        ]);
    }

    public function store(StockAdjustmentRequest $request){
        $adjustment = $this->service->createAdjustment($request->validated());
        return redirect()
            ->route('inventory.stock-adjustments.index') 
            ->with('success', 'Adjustment created successfully.');
    }

    public function show(StockAdjustment $stockAdjustment): Response
    {
        $stockAdjustment->load(['items.item', 'store', 'approver']);

        return Inertia::render('Inventory/StockAdjustments/Show', [
            'adjustment' => $stockAdjustment,
        ]);
    }

    public function approve(StockAdjustment $stockAdjustment){
        $this->service->approveAdjustment($stockAdjustment);
        return back()->with('success', 'Stock adjustment approved and inventory updated.');
    }
}