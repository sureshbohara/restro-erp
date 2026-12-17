<?php

namespace App\Http\Controllers\Table;

use App\Http\Controllers\Controller;
use App\Http\Requests\Table\TableRequest;
use App\Models\Table\Table;
use App\Services\Table\TableService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TableController extends Controller
{
    public function __construct(protected TableService $service) {}

    public function index(Request $request)
    {
        $branchId = auth()->user()->branch_id ?? 1;

        return Inertia::render('Table/Tables/Index', [
            'tables'   => $this->service->getAll($request->all()),
            'filters'  => $request->only(['search', 'floor_id', 'status']),
            'floors'   => $this->service->getFloors($branchId),
            'sections' => $this->service->getSections($branchId), 
        ])->with('fresh', true);
    }



    public function liveStatus(Request $request)
    {
        $branchId = auth()->user()->branch_id ?? 1;

        return Inertia::render('Table/Tables/LiveStatus', [
            'layout' => $this->service->getLiveStatus($branchId),
        ]);
    }

    public function store(TableRequest $request)
    {
        $data = $request->validated();
        $data['branch_id'] = auth()->user()->branch_id ?? 1;

        $this->service->create($data);
        return back()->with('success', 'Table created successfully.');
    }

    public function update(TableRequest $request, Table $table)
    {
        $this->service->update($table, $request->validated());
        return back()->with('success', 'Table updated successfully.');
    }

    public function destroy(Table $table)
    {
        $this->service->delete($table);
        return back()->with('success', 'Table deleted successfully.');
    }

    public function updateStatus(Request $request, Table $table)
    {
        $request->validate([
            'status' => 'required|in:available,occupied,reserved,cleaning',
        ]);

        $this->service->updateStatus($table, $request->status);
        return back()->with('success', 'Table status updated.');
    }
}