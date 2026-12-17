<?php

namespace App\Http\Controllers\Order;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\OrderTransferRequest;
use App\Services\Order\OrderTransferService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderTransferController extends Controller
{
    public function __construct(protected OrderTransferService $service)
    {
    }

    public function index(Request $request): Response
    {
        $transfers = \App\Models\Order\OrderTransfer::with([
            'fromOrder:id,order_no',
            'toOrder:id,order_no',
            'creator:id,name',
        ])
        ->orderBy('created_at', 'desc')
        ->paginate(20);

        return Inertia::render('Order/Transfers/Index', [
            'transfers' => $transfers,
        ]);
    }

    public function store(OrderTransferRequest $request){
        $this->service->processTransfer($request->validated());
        return back()->with('success', 'Order transfer completed successfully.');
    }
}