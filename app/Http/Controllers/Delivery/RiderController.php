<?php

namespace App\Http\Controllers\Delivery;

use App\Http\Controllers\Controller;
use App\Models\Delivery\Rider;
use App\Services\Delivery\RiderService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RiderController extends Controller
{
    public function __construct(protected RiderService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Delivery/Riders/Index', [
            'riders'  => $this->service->getAll($request->all()),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function updateStatus(Request $request, Rider $rider)
    {
        $request->validate([
            'status' => 'required|in:available,busy,offline',
        ]);

        $rider->update(['status' => $request->status]);

        return back()->with('success', 'Rider status updated successfully.');
    }
}