<?php

namespace App\Http\Controllers\Branch;

use App\Http\Controllers\Controller;
use App\Http\Requests\Branch\BranchRequest;
use App\Models\Branch\Branch;
use App\Services\Branch\BranchService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BranchController extends Controller
{
    public function __construct(protected BranchService $service) {}

    public function index(Request $request){
        $branches = $this->service->getAll($request->all());
        $formatted = $branches->getCollection()->map(fn($b) => [
            'id'                     => $b->id,
            'name'                   => $b->name,
            'code'                   => $b->code,
            'type'                   => $b->type,
            'phone'                  => $b->phone,
            'email'                  => $b->email,
            'vat_percent'            => $b->vat_percent,
            'service_charge_percent' => $b->service_charge_percent,
            'status'                 => $b->status,
            'receipt_footer'         => $b->receipt_footer, 
            'printer_ip'             => $b->printer_ip,     
        ]);

        return Inertia::render('Branch/Branches/Index', [
            'branches' => [
                'data'         => $formatted,
                'links'        => $branches->linkCollection()->toArray(),
                'total'        => $branches->total(),
                'current_page' => $branches->currentPage(),
                'last_page'    => $branches->lastPage(),
            ],
            'filters' => $request->only(['search', 'type', 'status']),
            'types'   => $this->service->getTypes(),
        ]);
    }

    public function store(BranchRequest $request){
        Branch::create($request->validated());
        return back()->with('success', 'Branch created successfully.');
    }

    public function update(BranchRequest $request, Branch $branch){
        $branch->update($request->validated());
        return back()->with('success', 'Branch updated successfully.');
    }

    public function destroy(Branch $branch){
        $this->service->delete($branch);
        return back()->with('success', 'Branch deleted successfully.');
    }

    public function updateStatus(Request $request, Branch $branch){
        $request->validate(['status' => 'required|in:active,inactive']);
        $this->service->updateStatus($branch, $request->status);
        return back()->with('success', 'Branch status updated.');
    }
}