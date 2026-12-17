<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\ShiftRequest;
use App\Models\Staff\Shift;
use App\Services\Staff\ShiftService;
use App\Services\Branch\BranchService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ShiftController extends Controller
{
    public function __construct(
        protected ShiftService $service,
        protected BranchService $branchService
    ) {}

    public function index(Request $request){
        $shifts = $this->service->getAll($request->all());
        
        $formatted = $shifts->getCollection()->map(fn($s) => [
            'id'         => $s->id,
            'name'       => $s->name,
            'branch_id'  => $s->branch_id,
            'branch_name'=> $s->branch->name ?? 'N/A',
            'start_time' => substr($s->start_time, 0, 5),
            'end_time'   => substr($s->end_time, 0, 5),
            'is_active'  => $s->is_active,
        ]);
        return Inertia::render('Staff/Shifts/Index', [
            'shifts' => [
                'data'         => $formatted,
                'links'        => $shifts->linkCollection()->toArray(),
                'total'        => $shifts->total(),
                'current_page' => $shifts->currentPage(),
                'last_page'    => $shifts->lastPage(),
            ],
            'filters'  => $request->only(['search', 'branch_id', 'is_active']),
            'branches' => $this->branchService->getParentBranches(),
        ]);
    }

    public function store(ShiftRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Shift created successfully.');
    }

    public function update(ShiftRequest $request, Shift $shift){
        $this->service->update($shift, $request->validated());
        return back()->with('success', 'Shift updated successfully.');
    }

    public function destroy(Shift $shift){
        $this->service->delete($shift);
        return back()->with('success', 'Shift deleted successfully.');
    }

    public function updateStatus(Request $request, Shift $shift){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($shift, $request->is_active);
        return back()->with('success', 'Shift status updated.');
    }
}