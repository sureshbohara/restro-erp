<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Models\Inventory\Item;
use App\Models\Inventory\Store;
use App\Models\Inventory\InventoryTransaction;
use App\Services\Inventory\InventoryTransactionService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InventoryTransactionController extends Controller
{
    public function __construct(protected InventoryTransactionService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Inventory/Transactions/Index', [
            'transactions' => $this->service->getAll($request->all()),
            'filters'      => $request->only(['search', 'type', 'store_id', 'item_id']),
            'stores'       => Store::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
            'items'        => Item::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'sku']),
        ]);
    }

    public function stock(Request $request): Response
    {
        return Inertia::render('Inventory/Transactions/StockOverview', [
            'items'      => $this->service->getStockOverview($request->all()),
            'filters'    => $request->only(['search', 'category', 'low_stock']),
            'categories' => Item::whereNotNull('category')
                ->distinct()
                ->pluck('category')
                ->sort()
                ->values(),
        ]);
    }

    public function show(InventoryTransaction $transaction): Response
    {
        $transaction->load(['item', 'store', 'creator']);
        
        return Inertia::render('Inventory/Transactions/Show', [
            'transaction' => $transaction,
        ]);
    }
}