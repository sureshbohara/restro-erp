<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\ItemRequest;
use App\Models\Inventory\Item;
use App\Models\Master\Unit;
use App\Services\Inventory\ItemService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ItemController extends Controller
{
    public function __construct(protected ItemService $service)
    {
    }

    private function getUserBranchId(): int
    {
        $user = auth()->user();
        
        if ($user && $user->hasRole('super_admin')) {
            return 1;
        }
        
        return $user->staff?->branch_id ?? 1;
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Inventory/Items/Index', [
            'items'      => $this->service->getAll($request->all()),
            'filters'    => $request->only(['search', 'category', 'is_active', 'low_stock']),
            'categories' => $this->service->getCategories(),
            'units'      => Unit::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'symbol']),
        ]);
    }

    public function store(ItemRequest $request)
    {
        $validatedData = $request->validated();
        $validatedData['branch_id'] = $this->getUserBranchId();
        
        $this->service->create($validatedData);

        return redirect()
            ->route('inventory.items.index')
            ->with('success', 'Item created successfully.');
    }

    public function update(ItemRequest $request, Item $item)
    {
        $validatedData = $request->validated();
        unset($validatedData['branch_id']); 
        
        $this->service->update($item, $validatedData);

        return redirect()
            ->route('inventory.items.index')
            ->with('success', 'Item updated successfully.');
    }

    public function destroy(Item $item)
    {
        if ($item->batches()->where('quantity', '>', 0)->exists()) {
            return back()->with('error', 'Cannot delete item with active stock.');
        }
        
        $this->service->delete($item);

        return redirect()
            ->route('inventory.items.index')
            ->with('success', 'Item deleted successfully.');
    }

    public function updateStatus(Request $request, Item $item)
    {
        $request->validate([
            'is_active' => 'required|boolean',
        ]);
        
        $this->service->updateStatus($item, $request->boolean('is_active'));

        return back()->with('success', 'Item status updated successfully.');
    }
}