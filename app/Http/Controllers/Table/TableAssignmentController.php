<?php

namespace App\Http\Controllers\Table;

use App\Http\Controllers\Controller;
use App\Http\Requests\Table\TableAssignmentRequest;
use App\Models\Table\TableAssignment;
use App\Services\Table\TableAssignmentService;
use App\Models\Table\Table;
use App\Models\Staff\Staff;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TableAssignmentController extends Controller
{
    public function __construct(protected TableAssignmentService $service) {}

    public function index(Request $request){
        $branchId = auth()->user()->branch_id ?? 1;
        return Inertia::render('Table/TableAssignments/Index', [
            'assignments' => $this->service->getAll($request->all()),
            'filters'     => $request->only(['date', 'staff_id']),
            'tables'      => Table::where('branch_id', $branchId)
                                  ->where('is_virtual', false)
                                  ->get(['id', 'name']),
            'staff'       => Staff::where('branch_id', $branchId)
                                  ->where('status', 'active')
                                  ->whereIn('designation', ['waiter', 'cashier', 'manager'])
                                  ->get(['id', 'name', 'designation']),
        ]);
    }

    public function store(TableAssignmentRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Table assigned successfully.');
    }

    public function destroy(TableAssignment $tableAssignment){
        $this->service->delete($tableAssignment);
        return back()->with('success', 'Assignment removed successfully.');
    }
}