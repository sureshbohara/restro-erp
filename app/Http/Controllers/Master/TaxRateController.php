<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\TaxRateRequest;
use App\Models\Master\TaxRate;
use App\Services\Master\TaxRateService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaxRateController extends Controller
{
    public function __construct(protected TaxRateService $service) {}

    public function index(Request $request){
        $taxRates = $this->service->getAll($request->all());
        $formatted = $taxRates->getCollection()->map(fn($t) => [
            'id'        => $t->id,
            'name'      => $t->name,
            'rate'      => $t->rate,
            'type'      => $t->type,
            'is_active' => $t->is_active,
        ]);
        return Inertia::render('Master/TaxRates/Index', [
            'taxRates' => [
                'data'         => $formatted,
                'links'        => $taxRates->linkCollection()->toArray(),
                'total'        => $taxRates->total(),
                'current_page' => $taxRates->currentPage(),
                'last_page'    => $taxRates->lastPage(),
            ],
            'filters' => $request->only(['search', 'type', 'is_active']),
            'types'   => $this->service->getTypes(),
        ]);
    }

    public function store(TaxRateRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Tax rate created successfully.');
    }

    public function update(TaxRateRequest $request, TaxRate $taxRate){
        $this->service->update($taxRate, $request->validated());
        return back()->with('success', 'Tax rate updated successfully.');
    }

    public function destroy(TaxRate $taxRate){
        $this->service->delete($taxRate);
        return back()->with('success', 'Tax rate deleted successfully.');
    }

    public function updateStatus(Request $request, TaxRate $taxRate){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($taxRate, $request->boolean('is_active'));
        return back()->with('success', 'Status updated.');
    }
    
}