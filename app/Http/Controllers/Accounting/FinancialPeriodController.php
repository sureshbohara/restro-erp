<?php

namespace App\Http\Controllers\Accounting;

use App\Http\Controllers\Controller;
use App\Http\Requests\Accounting\FinancialPeriodRequest;
use App\Models\Accounting\FinancialPeriod;
use App\Services\Accounting\FinancialPeriodService;
use App\Models\Branch\Branch;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FinancialPeriodController extends Controller
{
    public function __construct(protected FinancialPeriodService $service)
    {
    }

    public function index(Request $request): Response
    {
        $periods = $this->service->getAll($request->all());

        $branches = Branch::where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Accounting/FinancialPeriods/Index', [
            'periods' => $periods,
            'filters' => $request->only(['search', 'branch_id', 'status']),
            'branches' => $branches,
        ]);
    }

    public function store(FinancialPeriodRequest $request)
    {
        $this->service->create($request->validated());

        return back()->with('success', 'Financial period created successfully.');
    }

    public function update(FinancialPeriodRequest $request, FinancialPeriod $financialPeriod)
    {
        if (!$financialPeriod->isOpen()) {
            return back()->with('error', 'Cannot edit a closed period.');
        }

        $this->service->update($financialPeriod, $request->validated());

        return back()->with('success', 'Financial period updated successfully.');
    }

    public function destroy(FinancialPeriod $financialPeriod)
    {
        if (!$financialPeriod->isOpen()) {
            return back()->with('error', 'Cannot delete a closed period.');
        }

        if ($financialPeriod->journalEntries()->exists()) {
            return back()->with('error', 'Cannot delete period with existing journal entries.');
        }

        $this->service->delete($financialPeriod);

        return back()->with('success', 'Financial period deleted successfully.');
    }

    public function close(FinancialPeriod $financialPeriod)
    {
        try {
            $this->service->closePeriod($financialPeriod);
            return back()->with('success', 'Financial period closed successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function reopen(FinancialPeriod $financialPeriod)
    {
        try {
            $this->service->reopenPeriod($financialPeriod);
            return back()->with('success', 'Financial period reopened successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}