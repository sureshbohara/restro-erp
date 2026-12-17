<?php

namespace App\Http\Controllers\Kitchen;

use App\Http\Controllers\Controller;
use App\Models\Kitchen\KitchenOrder;
use App\Models\Kitchen\PreparationCounter;
use App\Services\Kitchen\KitchenOrderService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class KitchenDisplayController extends Controller
{
    public function __construct(protected KitchenOrderService $service) {}

    public function index(Request $request)
    {
        $counters = PreparationCounter::where('is_active', true)
            ->where('branch_id', auth()->user()->branch_id ?? 1)
            ->get();

        $selectedCounterId = $request->query('counter_id', $counters->first()?->id);

        return Inertia::render('Kitchen/Kds/Index', [
            'counters' => $counters,
            'selectedCounterId' => $selectedCounterId,
        ]);
    }

    public function data(Request $request)
    {
        $counterId = $request->query('counter_id');

        if (!$counterId) {
            return response()->json(['orders' => []]);
        }

        $orders = KitchenOrder::with(['items.orderItem.menuItem', 'order'])
            ->where('preparation_counter_id', $counterId)
            ->whereIn('status', ['pending', 'preparing', 'ready'])
            ->orderByDesc('priority')
            ->orderBy('created_at', 'asc')
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'kot_no' => $order->kot_no,
                    'order_no' => $order->order->order_no ?? 'N/A',
                    'status' => $order->status,
                    'priority' => $order->priority,
                    'elapsed_minutes' => $order->getElapsedMinutesAttribute(),
                    'is_overdue' => $order->isOverdue(),
                    'estimated_minutes' => $order->estimated_minutes,
                    'notes' => $order->notes,
                    'created_at' => $order->created_at->format('H:i'),
                    'items' => $order->items->map(function ($item) {
                        return [
                            'id' => $item->id,
                            'name' => $item->orderItem?->menuItem?->name ?? 'Unknown',
                            'quantity' => $item->orderItem?->quantity ?? 1,
                            'status' => $item->status,
                            'notes' => $item->notes,
                            'elapsed_minutes' => $item->getElapsedMinutesAttribute(),
                        ];
                    }),
                ];
            });

        return response()->json(['orders' => $orders]);
    }

    public function markReady($itemId){
        $item = \App\Models\Kitchen\KitchenOrderItem::findOrFail($itemId);
        $this->service->markItemReady($item);

        return back()->with('success', 'Item marked as ready.');
    }


    public function startPreparing(KitchenOrder $kot){
        $this->service->startPreparing($kot);
        return back()->with('success', 'Preparation started successfully.');
    }

    public function markServed(KitchenOrder $kot){
        $this->service->markAsServed($kot);
        return back()->with('success', 'KOT marked as served successfully.');
    }
}