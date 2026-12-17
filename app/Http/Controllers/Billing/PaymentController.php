<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\PaymentRequest;
use App\Models\Billing\Payment;
use App\Services\Billing\PaymentService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function __construct(protected PaymentService $service)
    {
    }

    public function index(Request $request): Response
    {
        $payments = Payment::with(['invoice', 'order', 'paymentMethod', 'receiver'])
            ->when($request->search, function ($query) use ($request) {
                $query->where('payment_no', 'like', '%' . $request->search . '%');
            })
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('Billing/Payments/Index', [
            'payments' => $payments,
            'filters'  => $request->only(['search']),
        ]);
    }
}