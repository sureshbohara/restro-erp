<?php

namespace App\Http\Controllers\Accounting;

use App\Http\Controllers\Controller;
use App\Http\Requests\Accounting\AccountRequest;
use App\Models\Accounting\Account;
use App\Models\Accounting\AccountGroup;
use App\Services\Accounting\AccountService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function __construct(protected AccountService $service)
    {
    }

    public function index(Request $request): Response
    {
        $accounts = $this->service->getAll($request->all());

        $groups = AccountGroup::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'type']);

        return Inertia::render('Accounting/Accounts/Index', [
            'accounts' => $accounts,
            'filters' => $request->only(['search', 'account_group_id', 'is_active']),
            'groups' => $groups,
        ]);
    }

    public function store(AccountRequest $request)
    {
        $this->service->create($request->validated());

        return back()->with('success', 'Account created successfully.');
    }

    public function update(AccountRequest $request, Account $account)
    {
        $this->service->update($account, $request->validated());

        return back()->with('success', 'Account updated successfully.');
    }

    public function destroy(Account $account)
    {
        if ($account->journalLines()->exists()) {
            return back()->with('error', 'Cannot delete account with journal entries.');
        }

        $this->service->delete($account);

        return back()->with('success', 'Account deleted successfully.');
    }

    public function updateStatus(Request $request, Account $account)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($account, $request->boolean('is_active'));

        return back()->with('success', 'Account status updated.');
    }
}