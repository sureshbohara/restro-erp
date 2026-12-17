<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use App\Http\Requests\Purchase\SupplierRequest;
use App\Models\Purchase\Supplier;
use App\Services\Purchase\SupplierService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SupplierController extends Controller
{
    public function __construct(protected SupplierService $service)
    {
    }

    public function index(Request $request){
        $suppliers = $this->service->getAll($request->all());
        $formatted = $suppliers->getCollection()->map(fn($s) => [
            'id'             => $s->id,
            'code'           => $s->code,
            'name'           => $s->name,
            'contact_person' => $s->contact_person,
            'phone'          => $s->phone,
            'email'          => $s->email,
            'pan_vat_no'     => $s->pan_vat_no,
            'status'         => (bool) $s->status,
        ]);
        return Inertia::render('Purchase/Suppliers/Index', [
            'suppliers' => [
                'data'         => $formatted,
                'links'        => $suppliers->linkCollection()->toArray(),
                'total'        => $suppliers->total(),
                'current_page' => $suppliers->currentPage(),
                'last_page'    => $suppliers->lastPage(),
            ],
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function store(SupplierRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Supplier created successfully.');
    }

    public function update(SupplierRequest $request, Supplier $supplier){
        $this->service->update($supplier, $request->validated());
        return back()->with('success', 'Supplier updated successfully.');
    }

    public function destroy(Supplier $supplier){
        if ($supplier->purchaseOrders()->exists()) {
            return back()->with('error', 'Cannot delete supplier with existing purchase orders.');
        }

        $this->service->delete($supplier);

        return back()->with('success', 'Supplier deleted successfully.');
    }

    public function updateStatus(Request $request, Supplier $supplier){
        $request->validate([
            'status' => 'required|boolean',
        ]);
        $this->service->updateStatus($supplier, $request->boolean('status'));
        return back()->with('success', 'Supplier status updated successfully.');
    }
}