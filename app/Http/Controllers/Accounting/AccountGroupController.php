<?php

namespace App\Http\Controllers\Accounting;

use App\Http\Controllers\Controller;
use App\Http\Requests\Accounting\AccountGroupRequest;
use App\Models\Accounting\AccountGroup;
use App\Services\Accounting\AccountGroupService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountGroupController extends Controller
{
    public function __construct(protected AccountGroupService $service)
    {
    }

    public function index(Request $request): Response
    {
        $groups = $this->service->getAll($request->all());

        return Inertia::render('Accounting/AccountGroups/Index', [
            'groups' => $groups,
            'filters' => $request->only(['search', 'type', 'is_active']),
            'types' => $this->service->getTypes(),
        ]);
    }

    public function store(AccountGroupRequest $request)
    {
        $this->service->create($request->validated());

        return back()->with('success', 'Account group created successfully.');
    }

    public function update(AccountGroupRequest $request, AccountGroup $accountGroup)
    {
        $this->service->update($accountGroup, $request->validated());

        return back()->with('success', 'Account group updated successfully.');
    }

    public function destroy(AccountGroup $accountGroup)
    {
        if ($accountGroup->accounts()->exists()) {
            return back()->with('error', 'Cannot delete group with existing accounts.');
        }

        if ($accountGroup->children()->exists()) {
            return back()->with('error', 'Cannot delete group with sub-groups.');
        }

        $this->service->delete($accountGroup);

        return back()->with('success', 'Account group deleted successfully.');
    }

    public function updateStatus(Request $request, AccountGroup $accountGroup)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($accountGroup, $request->boolean('is_active'));

        return back()->with('success', 'Account group status updated.');
    }
}