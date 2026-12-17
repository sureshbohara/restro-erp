<?php

namespace App\Http\Controllers\Kitchen;

use App\Http\Controllers\Controller;
use App\Http\Requests\Kitchen\KitchenOrderRequest;
use App\Models\Kitchen\KitchenOrder;
use App\Services\Kitchen\KitchenOrderService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KitchenOrderController extends Controller
{
    public function __construct(protected KitchenOrderService $service)
    {
    }

    private function getUserBranchId(): int
    {
        $user = auth()->user();
        
        if ($user->hasRole('super_admin')) {
            return 0;
        }

        return $user->staff?->branch_id ?? 1;
    }

    public function index(Request $request): Response
    {
        $branchId = $this->getUserBranchId();

        $query = KitchenOrder::with(['counter', 'order'])
            ->when($branchId > 0, function ($q) use ($branchId) {
                $q->whereHas('counter', function ($subQ) use ($branchId) {
                    $subQ->where('branch_id', $branchId);
                });
            })
            ->when($request->status, function ($q) use ($request) {
                $q->where('status', $request->status);
            })
            ->when($request->search, function ($q) use ($request) {
                $search = $request->search;
                $q->where(function ($subQ) use ($search) {
                    $subQ->where('kot_no', 'like', "%{$search}%")
                         ->orWhereHas('order', function ($oQ) use ($search) {
                             $oQ->where('order_no', 'like', "%{$search}%");
                         });
                });
            })
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('Kitchen/KitchenOrders/Index', [
            'orders' => $query,
            'filters' => $request->only(['status', 'search', 'counter_id']),
        ]);
    }

    public function show(KitchenOrder $kitchenOrder): Response
    {
        $kitchenOrder->load(['items.orderItem.menuItem', 'counter', 'order']);
        
        return Inertia::render('Kitchen/KitchenOrders/Show', [
            'order' => $kitchenOrder,
        ]);
    }

    public function start(KitchenOrder $kitchenOrder)
    {
        $this->service->startPreparing($kitchenOrder);
        return back()->with('success', 'Preparation started.');
    }

    public function ready(KitchenOrder $kitchenOrder)
    {
        $this->service->markAsReady($kitchenOrder);
        return back()->with('success', 'KOT marked as ready.');
    }

    public function served(KitchenOrder $kitchenOrder)
    {
        $this->service->markAsServed($kitchenOrder);
        return back()->with('success', 'KOT marked as served.');
    }


    public function cancel(KitchenOrderRequest $request, KitchenOrder $kitchenOrder){
        $this->service->cancelKot($kitchenOrder, $request->validated('reason'));
        return back()->with('success', 'KOT cancelled.');
    }

  
    public function updatePriority(KitchenOrderRequest $request, KitchenOrder $kitchenOrder){
        $kitchenOrder->update(['priority' => $request->validated('priority')]);
        return back()->with('success', 'Priority updated.');
    }
}