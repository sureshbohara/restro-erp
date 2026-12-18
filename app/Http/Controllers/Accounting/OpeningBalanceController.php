<?php

namespace App\Http\Controllers\Accounting;

use App\Http\Controllers\Controller;
use App\Models\Accounting\Account;
use App\Models\Branch\Branch;
use App\Models\CRM\Customer;
use App\Models\Purchase\Supplier; 
use App\Services\Accounting\OpeningBalanceService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OpeningBalanceController extends Controller
{
    public function __construct(protected OpeningBalanceService $service) {}

    public function index(Request $request)
    {
        $balances = $this->service->getAll($request->all());

        return Inertia::render('Accounting/OpeningBalances/Index', [
            'balances' => $balances,
            'filters' => $request->only(['search', 'branch_id', 'party_type']),
            'branches' => Branch::where('status', 'active')->get(['id', 'name']),
            'customers' => Customer::where('is_active', true)->get(['id', 'name']),
            'suppliers' => Supplier::where('status', true)->get(['id', 'name']),
            'accounts' => Account::where('is_active', true)->with('group')->get(['id', 'name', 'code']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'branch_id' => 'required|exists:branches,id',
            'as_of_date' => 'required|date',
            'items' => 'required|array|min:1',
            'items.*.party_type' => 'required|string',
            'items.*.party_id' => 'required|integer',
            'items.*.account_id' => 'required|exists:accounts,id',
            'items.*.amount' => 'required|numeric|min:0',
            'items.*.type' => 'required|in:receivable,payable',
        ]);

        $this->service->createOpeningBalances($validated);

        return back()->with('success', 'Opening balances saved successfully.');
    }

    public function destroy($id)
    {
        $this->service->delete($this->service->find($id));
        return back()->with('success', 'Opening balance deleted.');
    }
}