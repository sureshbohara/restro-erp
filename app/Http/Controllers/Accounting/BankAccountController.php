<?php

namespace App\Http\Controllers\Accounting;

use App\Http\Controllers\Controller;
use App\Http\Requests\Accounting\BankAccountRequest;
use App\Models\Accounting\BankAccount;
use App\Models\Accounting\Account;
use App\Services\Accounting\BankAccountService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BankAccountController extends Controller
{
    public function __construct(protected BankAccountService $service)
    {
    }

    public function index(Request $request): Response
    {
        $bankAccounts = $this->service->getAll($request->all());
        $accounts = Account::where('is_active', true)
            ->with('group')
            ->whereHas('group', fn($q) => $q->where('type', 'asset'))
            ->orderBy('name')
            ->get(['id', 'name', 'code'])
            ->map(fn($a) => [
                'value' => $a->id,
                'label' => $a->code . ' - ' . $a->name,
            ]);

        return Inertia::render('Accounting/BankAccounts/Index', [
            'bankAccounts' => $bankAccounts,
            'filters' => $request->only(['search', 'is_active']),
            'accounts' => $accounts,
        ]);
    }

    public function store(BankAccountRequest $request)
    {
        $this->service->create($request->validated());

        return back()->with('success', 'Bank account created successfully.');
    }

    public function update(BankAccountRequest $request, BankAccount $bankAccount)
    {
        $this->service->update($bankAccount, $request->validated());

        return back()->with('success', 'Bank account updated successfully.');
    }

    public function destroy(BankAccount $bankAccount)
    {
        $this->service->delete($bankAccount);

        return back()->with('success', 'Bank account deleted successfully.');
    }

    public function updateStatus(Request $request, BankAccount $bankAccount)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($bankAccount, $request->boolean('is_active'));

        return back()->with('success', 'Bank account status updated.');
    }
}