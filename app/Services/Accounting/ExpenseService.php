<?php

namespace App\Services\Accounting;

use App\Models\Accounting\Expense;
use App\Services\BaseService;
use App\Services\Concerns\CreatesJournalEntry;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Exception;

class ExpenseService extends BaseService
{
    use CreatesJournalEntry;

    protected array $searchable = ['expense_no', 'description'];
    protected array $filterable = ['branch_id', 'status', 'expense_category_id', 'financial_period_id'];
    protected array $relations = ['category', 'account', 'paymentMethod', 'branch', 'approver'];
    protected string $statusColumn = 'status';

    protected function model(): string { return Expense::class; }

    public function approveExpense(Expense $expense): Expense
    {
        if ($expense->status !== 'pending') {
            throw new Exception('Only pending expenses can be approved.');
        }
        $expense->update(['status' => 'approved', 'approved_by' => Auth::id()]);
        return $expense->fresh();
    }

    public function rejectExpense(Expense $expense): Expense
    {
        if ($expense->status === 'paid') {
            throw new Exception('Cannot reject a paid expense.');
        }
        $expense->update(['status' => 'rejected']);
        return $expense->fresh();
    }

    public function markAsPaid(Expense $expense): Expense
    {
        return DB::transaction(function () use ($expense) {
            if ($expense->status === 'paid') {
                throw new Exception('Expense is already paid.');
            }

            $expense->update([
                'status' => 'paid',
                'approved_by' => $expense->approved_by ?? Auth::id(),
            ]);

            $paymentMethodName = $expense->paymentMethod?->name ?? 'Cash';
            $creditAccountId = $expense->paymentMethod?->account_id ?? $this->getDefaultCashAccountId($expense->branch_id);
            $categoryName = $expense->category?->name ?? 'Unknown Category';

            // ⭐ NEW: Use Trait instead of manual JournalEntry creation
            if ($expense->amount > 0) {
                $this->createJournalEntry(
                    reference: $expense,
                    linesConfig: [
                        [
                            'account_code' => $expense->account->code ?? '5700', // Fallback to general expense
                            'debit'        => $expense->amount,
                            'credit'       => 0,
                            'description'  => "Expense: {$categoryName}",
                        ],
                        [
                            'account_code' => $this->getAccountCodeById($creditAccountId),
                            'debit'        => 0,
                            'credit'       => $expense->amount,
                            'description'  => "Paid via: {$paymentMethodName}",
                        ],
                    ],
                    meta: [
                        'branch_id'   => $expense->branch_id,
                        'entry_date'  => $expense->expense_date,
                        'description' => "Auto-JE for Expense: {$expense->expense_no}",
                    ]
                );
            }

            return $expense->fresh();
        });
    }

    private function getDefaultCashAccountId(int $branchId): int
    {
        return 1;
    }

    private function getAccountCodeById(int $accountId): string
    {
        return \App\Models\Accounting\Account::find($accountId)?->code ?? '1100';
    }
}