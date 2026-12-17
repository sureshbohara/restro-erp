<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\StoreRequest;
use App\Models\Inventory\Store;
use App\Services\Inventory\StoreService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoreController extends Controller
{
    public function __construct(protected StoreService $service)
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
        $branchId = $this->getUserBranchId();

        return Inertia::render('Inventory/Stores/Index', [
            'stores'  => $this->service->getAll($request->all(), 20, $branchId),
            'filters' => $request->only(['search', 'type', 'is_active']),
        ]);
    }

    public function store(StoreRequest $request)
    {
        $validatedData = $request->validated();
        $validatedData['branch_id'] = $this->getUserBranchId();
        
        $this->service->create($validatedData);

        return redirect()
            ->route('inventory.stores.index')
            ->with('success', 'Store created successfully.');
    }

    public function update(StoreRequest $request, Store $store)
    {
        $this->service->update($store, $request->validated());

        return redirect()
            ->route('inventory.stores.index')
            ->with('success', 'Store updated successfully.');
    }

    public function destroy(Store $store)
    {
        if ($store->batches()->where('quantity', '>', 0)->exists()) {
            return back()->with('error', 'Cannot delete store with active stock.');
        }
        
        $this->service->delete($store);

        return redirect()
            ->route('inventory.stores.index')
            ->with('success', 'Store deleted successfully.');
    }

    public function updateStatus(Request $request, Store $store)
    {
        $request->validate([
            'is_active' => 'required|boolean',
        ]);
        
        $this->service->updateStatus($store, $request->boolean('is_active'));

        return back()->with('success', 'Store status updated successfully.');
    }
}