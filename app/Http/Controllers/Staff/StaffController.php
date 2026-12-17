<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StaffRequest;
use App\Models\Staff\Staff;
use App\Services\Staff\StaffService;
use App\Services\Branch\BranchService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class StaffController extends Controller
{
    public function __construct(protected StaffService $service, protected BranchService $branchService){}


    public function index(Request $request){
        $staffList = $this->service->getAll($request->all());
        $formatted = $staffList->getCollection()->map(fn($s) => [
            'id'                => $s->id,
            'name'              => $s->name,
            'employee_code'     => $s->employee_code,
            'designation'       => $s->designation,
            'phone'             => $s->phone,
            'email'             => $s->email,
            'gender'            => $s->gender,
            'address'           => $s->address,
            'branch_id'         => $s->branch_id,
            'branch_name'       => $s->branch->name ?? 'N/A',
            'joining_date'      => $s->joining_date?->format('Y-m-d'),
            'resign_date'       => $s->resign_date?->format('Y-m-d'),
            'basic_salary'      => $s->basic_salary,
            'commission_percent'=> $s->commission_percent,
            'status'            => $s->status,
            'image_url'         => $s->image ? asset('storage/' . $s->image) : null,
        ]);
        return Inertia::render('Staff/Staff/Index', [
            'staff' => [
                'data'         => $formatted,
                'links'        => $staffList->linkCollection()->toArray(),
                'total'        => $staffList->total(),
                'current_page' => $staffList->currentPage(),
                'last_page'    => $staffList->lastPage(),
            ],
            'filters'      => $request->only(['search', 'branch_id', 'designation', 'status']),
            'branches'     => $this->branchService->getParentBranches(),
            'designations' => $this->service->getDesignations(),
        ]);
    }

    public function store(StaffRequest $request){
        $data = $request->validated();
        $this->service->create($data);
        return back()->with('success', 'Staff member added successfully.');
    }



    public function update(StaffRequest $request, Staff $staff){
        $data = $request->validated();
        $this->service->update($staff, $data);
        return back()->with('success', 'Staff member updated successfully.');
    }



    public function destroy(Staff $staff){
        if ($staff->image && Storage::disk('public')->exists($staff->image)) {
            Storage::disk('public')->delete($staff->image);
        }
        $this->service->delete($staff);
        return back()->with('success', 'Staff member deleted successfully.');
    }

    public function updateStatus(Request $request, Staff $staff){
        $request->validate(['status' => 'required|in:active,inactive,resigned']);
        $this->service->updateStatus($staff, $request->status);
        return back()->with('success', 'Staff status updated successfully.');
    }


}