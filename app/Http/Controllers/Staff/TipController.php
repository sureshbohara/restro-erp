<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\TipRequest;
use App\Models\Staff\Tip;
use App\Services\Staff\TipService;
use App\Services\Branch\BranchService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TipController extends Controller
{
    public function __construct(
        protected TipService $service,
        protected BranchService $branchService
    ) {}

    public function index(Request $request)
    {
        $tips = $this->service->getAll($request->all());
        
        $formatted = $tips->getCollection()->map(fn($t) => [
            'id'             => $t->id,
            'branch_id'      => $t->branch_id,
            'branch_name'    => $t->branch->name ?? 'N/A',
            'staff_id'       => $t->staff_id,
            'staff_name'     => $t->staff->name ?? 'Unassigned',
            'amount'         => $t->amount,
            'payment_method' => $t->payment_method,
            'tip_date'       => $t->tip_date->format('Y-m-d'),
        ]);

        return Inertia::render('Staff/Tips/Index', [
            'tips' => [
                'data'         => $formatted,
                'links'        => $tips->linkCollection()->toArray(),
                'total'        => $tips->total(),
                'current_page' => $tips->currentPage(),
                'last_page'    => $tips->lastPage(),
            ],
            'filters'  => $request->only(['search', 'branch_id', 'tip_date']),
            'branches' => $this->branchService->getParentBranches(),
        ]);
    }

    public function store(TipRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Tip recorded successfully.');
    }

    public function update(TipRequest $request, Tip $tip)
    {
        $this->service->update($tip, $request->validated());
        return back()->with('success', 'Tip updated successfully.');
    }

    public function destroy(Tip $tip)
    {
        $this->service->delete($tip);
        return back()->with('success', 'Tip deleted successfully.');
    }
}