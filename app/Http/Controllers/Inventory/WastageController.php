<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\WastageRequest;
use App\Models\Inventory\Item;
use App\Models\Inventory\Store;
use App\Models\Inventory\Wastage;
use App\Services\Inventory\WastageService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WastageController extends Controller
{
    public function __construct(protected WastageService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Inventory/Wastages/Index', [
            'wastages' => $this->service->getAll($request->all()),
            'filters'  => $request->only(['branch_id', 'store_id', 'item_id', 'type', 'date_from', 'date_to']),
            'items'    => Item::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'sku']),
            'stores'   => Store::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Inventory/Wastages/Form', [
            'wastage' => null,
            'items'   => Item::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'sku', 'average_cost']),
            'stores'  => Store::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
        ]);
    }

    public function store(WastageRequest $request)
    {
        $this->service->createWastage($request->validated());

        return redirect()
            ->route('inventory.wastages.index')
            ->with('success', 'Wastage recorded successfully.');
    }

    public function show(Wastage $wastage): Response
    {
        $wastage->load(['item.unit', 'store', 'creator']);

        return Inertia::render('Inventory/Wastages/Show', [
            'wastage' => $wastage,
        ]);
    }
}