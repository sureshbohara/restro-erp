<?php

namespace App\Http\Controllers\Delivery;

use App\Http\Controllers\Controller;
use App\Http\Requests\Delivery\DeliveryRequest;
use App\Models\Delivery\Delivery;
use App\Models\Delivery\Rider;
use App\Models\Delivery\DeliveryZone;
use App\Services\Delivery\DeliveryService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DeliveryController extends Controller
{
    public function __construct(protected DeliveryService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Delivery/Deliveries/Index', [
            'deliveries' => $this->service->getAll($request->all()),
            'filters'    => $request->only(['status', 'rider_id', 'search']),
            'riders'     => Rider::where('status', '!=', 'offline')
                ->get(['id', 'name', 'phone', 'status']),
            'zones'      => DeliveryZone::where('is_active', true)
                ->get(['id', 'name', 'delivery_charge', 'estimated_minutes']),
        ]);
    }

    public function store(DeliveryRequest $request)
    {
        $this->service->create($request->validated());

        return back()->with('success', 'Delivery created successfully.');
    }

    public function show(Delivery $delivery): Response
    {
        $delivery->load([
            'order.items.menuItem',
            'order.items.variant',
            'rider',
            'zone',
        ]);

        return Inertia::render('Delivery/Deliveries/Show', [
            'delivery' => $delivery,
        ]);
    }

    public function assignRider(Request $request, Delivery $delivery){
        $request->validate(['rider_id' => 'required|exists:riders,id']);

        $this->service->assignRider($delivery, $request->rider_id);

        return back()->with('success', 'Rider assigned successfully.');
    }

    public function dispatch(Delivery $delivery){
        $this->service->dispatch($delivery);

        return back()->with('success', 'Delivery dispatched successfully.');
    }

    public function markDelivered(Delivery $delivery){
        $this->service->markDelivered($delivery);

        return back()->with('success', 'Delivery marked as delivered.');
    }

    public function cancel(Delivery $delivery){
        $this->service->cancel($delivery);

        return back()->with('success', 'Delivery cancelled successfully.');
    }
}