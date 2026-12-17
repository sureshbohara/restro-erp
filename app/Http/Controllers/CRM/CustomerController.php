<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\CustomerRequest;
use App\Models\CRM\Customer;
use App\Models\CRM\MembershipTier;
use App\Services\CRM\CustomerService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function __construct(protected CustomerService $service) {}

    public function index(Request $request): Response
    {
        return Inertia::render('CRM/Customers/Index', [
            'customers' => $this->service->getAll($request->all()),
            'filters' => $request->only(['search', 'membership_tier_id', 'segment']),
            'tiers' => MembershipTier::where('is_active', true)->get(['id', 'name']),
        ]);
    }

    public function store(CustomerRequest $request)
    {
        $data = $request->validated();
        $data['code'] = $data['code'] ?? $this->service->generateCode();
        $data['branch_id'] = auth()->user()->staff?->branch_id ?? null;

        $customer = $this->service->create($data);
        $this->service->updateSegment($customer);

        return back()->with('success', 'Customer created successfully.');
    }


    public function show(Customer $customer): Response
    {
        $customer->load([
            'membershipTier',
            'walletTransactions' => fn($q) => $q->latest()->limit(50), 
            'loyaltyPoints' => fn($q) => $q->latest()->limit(50),    
        ]);

        return Inertia::render('CRM/Customers/Show', [
            'customer' => $customer,
        ]);
    }

    public function update(CustomerRequest $request, Customer $customer)
    {
        $this->service->update($customer, $request->validated());
        $this->service->updateSegment($customer);
        return back()->with('success', 'Customer updated successfully.');
    }

    public function destroy(Customer $customer)
    {
        $this->service->delete($customer);
        return back()->with('success', 'Customer deleted successfully.');
    }

    public function updateStatus(Request $request, Customer $customer)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($customer, $request->boolean('is_active'));
        return back()->with('success', 'Status updated.');
    }
    
  
}