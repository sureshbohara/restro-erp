<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\LoyaltyPointRequest;
use App\Models\CRM\Customer;
use App\Services\CRM\LoyaltyPointService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LoyaltyPointController extends Controller
{
    public function __construct(protected LoyaltyPointService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('CRM/LoyaltyPoints/Index', [
            'transactions' => $this->service->getAll($request->all()),
            'customers' => Customer::where('is_active', true)->get(['id', 'name', 'phone']),
        ]);
    }

    public function store(LoyaltyPointRequest $request)
    {
        $data = $request->validated();
        $this->service->addPoints($data['customer_id'], $data['points'], $data['remarks'] ?? null, $data['order_id'] ?? null);
        return back()->with('success', 'Points added successfully.');
    }

    public function redeem(Request $request, Customer $customer)
    {
        $request->validate([
            'points' => 'required|integer|min:1',
            'remarks' => 'nullable|string|max:1000',
        ]);

        $this->service->redeemPoints($customer->id, $request->points, $request->remarks);
        return back()->with('success', 'Points redeemed successfully.');
    }
}