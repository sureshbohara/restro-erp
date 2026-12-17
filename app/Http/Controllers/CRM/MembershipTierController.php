<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\MembershipTierRequest;
use App\Models\CRM\MembershipTier;
use App\Services\CRM\MembershipTierService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MembershipTierController extends Controller
{
    public function __construct(protected MembershipTierService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('CRM/MembershipTiers/Index', [
            'tiers' => $this->service->getAll($request->all()),
        ]);
    }

    public function store(MembershipTierRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Membership tier created.');
    }

    public function update(MembershipTierRequest $request, MembershipTier $membershipTier)
    {
        $this->service->update($membershipTier, $request->validated());
        return back()->with('success', 'Membership tier updated.');
    }

    public function destroy(MembershipTier $membershipTier)
    {
        if ($membershipTier->customers()->exists()) {
            return back()->with('error', 'Cannot delete tier assigned to customers.');
        }
        $this->service->delete($membershipTier);
        return back()->with('success', 'Membership tier deleted.');
    }

    public function updateStatus(Request $request, MembershipTier $membershipTier)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($membershipTier, $request->boolean('is_active'));
        return back()->with('success', 'Status updated.');
    }
}