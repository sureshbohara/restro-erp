<?php

namespace App\Http\Controllers\Online;

use App\Http\Controllers\Controller;
use App\Http\Requests\Online\OnlineOrderRequest;
use App\Models\Online\OnlineOrder;
use App\Services\Online\OnlineOrderService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OnlineOrderController extends Controller
{
    public function __construct(protected OnlineOrderService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Online/OnlineOrders/Index', [
            'orders'  => $this->service->getAll($request->all()),
            'filters' => $request->only(['status', 'source', 'search']),
        ]);
    }

    public function store(OnlineOrderRequest $request)
    {
        $data = $request->validated();
        $data['branch_id'] = auth()->user()->staff?->branch_id ?? 1;

        $this->service->create($data);

        return back()->with('success', 'Online order created successfully.');
    }

    public function show(OnlineOrder $onlineOrder): Response
    {
        $onlineOrder->load(['order.items', 'order.customer']);

        return Inertia::render('Online/OnlineOrders/Show', [
            'order' => $onlineOrder,
        ]);
    }

    public function accept(OnlineOrder $onlineOrder)
    {
        $this->service->accept($onlineOrder);

        return back()->with('success', 'Order accepted successfully.');
    }

    public function cancel(OnlineOrder $onlineOrder)
    {
        $this->service->cancel($onlineOrder);

        return back()->with('success', 'Order cancelled successfully.');
    }
}