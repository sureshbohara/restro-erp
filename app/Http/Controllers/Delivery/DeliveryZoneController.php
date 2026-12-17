<?php

namespace App\Http\Controllers\Delivery;

use App\Http\Controllers\Controller;
use App\Http\Requests\Delivery\DeliveryZoneRequest;
use App\Models\Delivery\DeliveryZone;
use App\Services\Delivery\DeliveryZoneService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DeliveryZoneController extends Controller
{
    public function __construct(protected DeliveryZoneService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Delivery/Zones/Index', [
            'zones'   => $this->service->getAll($request->all()),
            'filters' => $request->only(['search', 'is_active']),
        ]);
    }

    public function store(DeliveryZoneRequest $request)
    {
        $data = $request->validated();
        $data['branch_id'] = auth()->user()->staff?->branch_id ?? 1;

        $this->service->create($data);

        return back()->with('success', 'Delivery zone created successfully.');
    }

    public function update(DeliveryZoneRequest $request, DeliveryZone $zone)
    {
        $this->service->update($zone, $request->validated());

        return back()->with('success', 'Delivery zone updated successfully.');
    }

    public function destroy(DeliveryZone $zone)
    {
        if ($zone->deliveries()->exists()) {
            return back()->with('error', 'Cannot delete zone with existing deliveries.');
        }

        $this->service->delete($zone);

        return back()->with('success', 'Delivery zone deleted successfully.');
    }

    public function updateStatus(Request $request, DeliveryZone $zone)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($zone, $request->boolean('is_active'));

        return back()->with('success', 'Zone status updated successfully.');
    }
}