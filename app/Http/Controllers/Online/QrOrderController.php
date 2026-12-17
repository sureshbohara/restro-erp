<?php

namespace App\Http\Controllers\Online;

use App\Http\Controllers\Controller;
use App\Http\Requests\Online\QrOrderRequest;
use App\Models\Online\QrOrder;
use App\Services\Online\QrOrderService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QrOrderController extends Controller
{
    public function __construct(protected QrOrderService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Online/QrOrders/Index', [
            'sessions' => $this->service->getAll($request->all()),
            'filters'  => $request->only(['status', 'search']),
        ]);
    }

    public function store(QrOrderRequest $request)
    {
        $data = $request->validated();
        $data['branch_id'] = auth()->user()->staff?->branch_id ?? 1;
        $data['status'] = 'open';

        $this->service->create($data);

        return back()->with('success', 'QR Session started successfully.');
    }

    public function show(QrOrder $qrOrder): Response
    {
        $qrOrder->load(['order.items', 'table']);

        return Inertia::render('Online/QrOrders/Show', [
            'session' => $qrOrder,
        ]);
    }

    public function close(QrOrder $qrOrder)
    {
        $this->service->closeSession($qrOrder);

        return back()->with('success', 'QR Session closed successfully.');
    }
}