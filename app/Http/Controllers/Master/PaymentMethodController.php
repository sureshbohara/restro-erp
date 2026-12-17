<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\PaymentMethodRequest;
use App\Models\Master\PaymentMethod;
use App\Services\Master\PaymentMethodService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PaymentMethodController extends Controller
{
    public function __construct(protected PaymentMethodService $service) {}

    public function index(Request $request){
        $methods = $this->service->getAll($request->all());

        $formatted = $methods->getCollection()->map(fn($m) => [
            'id'                 => $m->id,
            'code'               => $m->code,
            'name'               => $m->name,
            'requires_reference' => $m->requires_reference,
            'is_active'          => $m->is_active,
        ]);
        return Inertia::render('Master/PaymentMethods/Index', [
            'paymentMethods' => [
                'data'         => $formatted,
                'links'        => $methods->linkCollection()->toArray(),
                'total'        => $methods->total(),
                'current_page' => $methods->currentPage(),
                'last_page'    => $methods->lastPage(),
            ],
            'filters' => $request->only(['search', 'is_active']),
        ]);
    }

    public function store(PaymentMethodRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Payment method created successfully.');
    }

    public function update(PaymentMethodRequest $request, PaymentMethod $paymentMethod){
        $this->service->update($paymentMethod, $request->validated());
        return back()->with('success', 'Payment method updated successfully.');
    }

    public function destroy(PaymentMethod $paymentMethod){
        $this->service->delete($paymentMethod);
        return back()->with('success', 'Payment method deleted successfully.');
    }

    public function updateStatus(Request $request, PaymentMethod $paymentMethod){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($paymentMethod, $request->boolean('is_active'));
        return back()->with('success', 'Status updated.');
    }
}