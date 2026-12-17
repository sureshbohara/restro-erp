<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StaffShiftRequest;
use App\Models\Staff\StaffShift;
use App\Models\Staff\Staff; 
use App\Models\Staff\Shift; 
use App\Services\Staff\StaffShiftService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StaffShiftController extends Controller
{
    public function __construct(protected StaffShiftService $service) {}

    public function index(Request $request){
        $staffShifts = $this->service->getAll($request->all());
        $formatted = $staffShifts->getCollection()->map(fn($ss) => [
            'id'          => $ss->id,
            'staff_id'    => $ss->staff_id,
            'staff_name'  => $ss->staff->name ?? 'N/A',
            'shift_id'    => $ss->shift_id,
            'shift_name'  => $ss->shift->name ?? 'N/A',
            'shift_date'  => $ss->shift_date->format('Y-m-d'),
            'status'      => $ss->status,
        ]);
        $staffOptions = Staff::where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn($s) => ['value' => $s->id, 'label' => $s->name])
            ->values()
            ->all();
        $shiftOptions = Shift::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn($s) => ['value' => $s->id, 'label' => $s->name])
            ->values()
            ->all();
        return Inertia::render('Staff/StaffShifts/Index', [
            'staff_shifts' => [
                'data'         => $formatted,
                'links'        => $staffShifts->linkCollection()->toArray(),
                'total'        => $staffShifts->total(),
                'current_page' => $staffShifts->currentPage(),
                'last_page'    => $staffShifts->lastPage(),
            ],
            'filters'       => $request->only(['search', 'shift_date', 'status']),
            'staff_options' => $staffOptions, 
            'shift_options' => $shiftOptions,
        ]);
    }

    public function store(StaffShiftRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Staff shift assigned successfully.');
    }

    public function update(StaffShiftRequest $request, StaffShift $staffShift){
        $this->service->update($staffShift, $request->validated());
        return back()->with('success', 'Staff shift updated successfully.');
    }

    public function destroy(StaffShift $staffShift){
        $this->service->delete($staffShift);
        return back()->with('success', 'Staff shift deleted successfully.');
    }
}