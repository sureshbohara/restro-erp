<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\RefundRequest;
use App\Models\Billing\Refund;
use App\Services\Billing\RefundService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RefundController extends Controller
{
    public function __construct(protected RefundService $service)
    {
    }

   
    public function index(Request $request): Response
    {
        $refunds = Refund::with([
            'invoice:id,invoice_no,total_amount,status',
            'payment:id,payment_no,amount',
            'approver:id,name',
        ])
        ->when($request->search, function ($query) use ($request) {
            $query->where('refund_no', 'like', '%' . $request->search . '%');
        })
        ->when($request->status, function ($query) use ($request) {
            $query->where('status', $request->status);
        })
        ->orderByDesc('created_at')
        ->paginate(20);

        return Inertia::render('Billing/Refunds/Index', [
            'refunds' => $refunds,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

   
    public function store(RefundRequest $request){
        $refund = $this->service->create($request->validated());
        return redirect()
            ->route('billing.refunds.show', $refund->id)
            ->with('success', 'Refund request created successfully.');
    }


    public function show(Refund $refund): Response
    {
        $refund->load([
            'invoice.order',
            'invoice.customer',
            'payment.paymentMethod',
            'approver:id,name',
        ]);
        return Inertia::render('Billing/Refunds/Show', [
            'refund' => $refund,
        ]);
    }

   
    public function approve(Refund $refund){
        $this->service->approve($refund);
        return back()->with('success', 'Refund approved and processed successfully.');
    }

 
    public function reject(Refund $refund){
        $this->service->reject($refund);
        return back()->with('success', 'Refund rejected.');
    }


    public function cancel(Refund $refund){
        $this->service->cancel($refund);
        return back()->with('success', 'Refund cancelled.');
    }
}