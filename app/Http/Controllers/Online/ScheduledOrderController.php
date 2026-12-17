<?php

namespace App\Http\Controllers\Online;

use App\Http\Controllers\Controller;
use App\Http\Requests\Online\ScheduledOrderRequest;
use App\Models\Online\ScheduledOrder;
use App\Services\Online\ScheduledOrderService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScheduledOrderController extends Controller
{
    public function __construct(protected ScheduledOrderService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Online/ScheduledOrders/Index', [
            'orders'  => $this->service->getAll($request->all()),
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    public function store(ScheduledOrderRequest $request)
    {
        $data = $request->validated();
        $data['status'] = 'pending';

        $this->service->create($data);

        return back()->with('success', 'Order scheduled successfully.');
    }

    public function show(ScheduledOrder $scheduledOrder): Response
    {
        $scheduledOrder->load(['order.items', 'order.customer']);

        return Inertia::render('Online/ScheduledOrders/Show', [
            'order' => $scheduledOrder,
        ]);
    }

    public function process(ScheduledOrder $scheduledOrder)
    {
        $this->service->processOrder($scheduledOrder);

        return back()->with('success', 'Scheduled order is now processing.');
    }
}