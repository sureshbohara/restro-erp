<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\UnitRequest;
use App\Models\Master\Unit;
use App\Services\Master\UnitService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UnitController extends Controller
{
    public function __construct(protected UnitService $service) {}

    public function index(Request $request){
        $units = $this->service->getAll($request->all());
        $formatted = $units->getCollection()->map(fn($u) => [
            'id'        => $u->id,
            'name'      => $u->name,
            'symbol'    => $u->symbol,
            'is_active' => $u->is_active,
        ]);
        return Inertia::render('Master/Units/Index', [
            'units' => [
                'data'         => $formatted,
                'links'        => $units->linkCollection()->toArray(),
                'total'        => $units->total(),
                'current_page' => $units->currentPage(),
                'last_page'    => $units->lastPage(),
            ],
            'filters' => $request->only(['search', 'is_active']),
        ]);
    }

    public function store(UnitRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Unit created successfully.');
    }

    public function update(UnitRequest $request, Unit $unit){
        $this->service->update($unit, $request->validated());
        return back()->with('success', 'Unit updated successfully.');
    }

    public function destroy(Unit $unit){
        $this->service->delete($unit);
        return back()->with('success', 'Unit deleted successfully.');
    }

    public function updateStatus(Request $request, Unit $unit){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($unit, $request->boolean('is_active'));
        return back()->with('success', 'Status updated.');
    }
}