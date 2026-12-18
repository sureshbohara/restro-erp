<?php

namespace App\Http\Controllers\Accounting;

use App\Http\Controllers\Controller;
use App\Http\Requests\Accounting\ExpenseRequest;
use App\Models\Accounting\Expense;
use App\Models\Accounting\Account;
use App\Models\Accounting\ExpenseCategory;
use App\Models\Accounting\FinancialPeriod;
use App\Models\Accounting\JournalEntry;
use App\Models\Master\PaymentMethod;
use App\Models\Branch\Branch;
use App\Services\Accounting\ExpenseService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    public function __construct(protected ExpenseService $service) {}

    public function index(Request $request): Response
    {
        $expenses = $this->service->getAll($request->all());
        return Inertia::render('Accounting/Expenses/Index', [
            'expenses' => $expenses,
            'filters' => $request->only(['search', 'status', 'branch_id']),
            'branches' => Branch::where('status', 'active')->get(['id', 'name'])->map(fn($b) => ['value' => $b->id, 'label' => $b->name]),
            'dropdownData' => $this->getDropdownData(),
        ]);
    }

    public function store(ExpenseRequest $request){
        $data = $request->validated();
        $data['expense_no'] = 'EXP-' . now()->format('Ymd') . '-' . strtoupper(substr(uniqid(), -6));
        $data['status'] = 'pending';

        $this->service->create($data);

        return back()->with('success', 'Expense created successfully.');
    }

    public function update(ExpenseRequest $request, Expense $expense){
        if ($expense->status !== 'pending') {
            return back()->with('error', 'Only pending expenses can be updated.');
        }

        $this->service->update($expense, $request->validated());

        return back()->with('success', 'Expense updated successfully.');
    }

    public function destroy(Expense $expense){
        if ($expense->status !== 'pending') {
            return back()->with('error', 'Only pending expenses can be deleted.');
        }

        $this->service->delete($expense);
        return back()->with('success', 'Expense deleted successfully.');
    }

    public function approve(Expense $expense){
        try {
            $this->service->approveExpense($expense);
            return back()->with('success', 'Expense approved successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function reject(Expense $expense){
        try {
            $this->service->rejectExpense($expense);
            return back()->with('success', 'Expense rejected successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function markPaid(Expense $expense){
        try {
            $this->service->markAsPaid($expense);
            return back()->with('success', 'Expense marked as paid and Journal Entry created.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    private function getDropdownData(): array
    {
        return [
            'categories' => ExpenseCategory::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn($c) => ['value' => $c->id, 'label' => $c->name]),
            
            'accounts' => Account::where('is_active', true)
                ->with('group')
                ->whereHas('group', fn($q) => $q->where('type', 'expense'))
                ->orderBy('name')
                ->get(['id', 'name', 'code'])
                ->map(fn($a) => ['value' => $a->id, 'label' => $a->code . ' - ' . $a->name]),
            
            'payment_methods' => PaymentMethod::where('is_active', true)
                ->get(['id', 'name'])
                ->map(fn($p) => ['value' => $p->id, 'label' => $p->name]),
            
            'financial_periods' => FinancialPeriod::where('status', 'open')
                ->orderByDesc('start_date')
                ->get(['id', 'name'])
                ->map(fn($p) => ['value' => $p->id, 'label' => $p->name]),
        ];
    }


  

}