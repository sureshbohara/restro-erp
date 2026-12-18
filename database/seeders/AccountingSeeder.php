<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Auth\User;
use App\Models\Master\PaymentMethod;
use App\Models\Accounting\AccountGroup;
use App\Models\Accounting\Account;
use App\Models\Accounting\BankAccount;
use App\Models\Accounting\ExpenseCategory;
use App\Models\Accounting\FinancialPeriod;
use App\Models\Accounting\JournalEntry;
use App\Models\Accounting\JournalEntryLine;
use App\Models\Accounting\Expense;
use App\Models\Accounting\OpeningBalance;
use Illuminate\Database\Seeder;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AccountingSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Main Branch Accounting Data seeding suru bhayo...");

        // ---------------------------------------------------------
        // 1. MAIN BRANCH CHECK
        // ---------------------------------------------------------
        $branch = Branch::where('code', 'MAIN')->first();

        if (!$branch) {
            $this->command->error('❌ Main Branch bhetena! Kripaya pahila BranchSeeder run garnuhos.');
            return;
        }

        // ---------------------------------------------------------
        // 2. DEPENDENCIES CHECK
        // ---------------------------------------------------------
        $user = User::orderBy('id')->first();
        $cashMethod = PaymentMethod::where('code', 'cash')->first();

        if (!$user || !$cashMethod) {
            $this->command->error('❌ User wa Cash Payment Method bhetena! Kripaya respective Seeders run garnuhos.');
            return;
        }

        // ---------------------------------------------------------
        // 3. ACCOUNT GROUPS (GLOBAL)
        // ---------------------------------------------------------
        $groups = [
            ['name' => 'Assets', 'code' => '1000', 'type' => 'asset', 'parent_id' => null],
            ['name' => 'Liabilities', 'code' => '2000', 'type' => 'liability', 'parent_id' => null],
            ['name' => 'Equity', 'code' => '3000', 'type' => 'equity', 'parent_id' => null],
            ['name' => 'Income', 'code' => '4000', 'type' => 'income', 'parent_id' => null],
            ['name' => 'Expenses', 'code' => '5000', 'type' => 'expense', 'parent_id' => null],
        ];

        $createdGroups = [];
        foreach ($groups as $group) {
            $createdGroups[$group['name']] = AccountGroup::updateOrCreate(
                ['code' => $group['code']],
                [
                    'name' => $group['name'],
                    'type' => $group['type'],
                    'parent_id' => $group['parent_id'],
                    'is_active' => true,
                ]
            );
        }

        // ---------------------------------------------------------
        // 4. ACCOUNTS (GLOBAL CHART OF ACCOUNTS)
        // ---------------------------------------------------------
        $accountsData = [
            // Assets
            ['group' => 'Assets', 'name' => 'Cash in Hand', 'code' => '1100', 'opening_balance' => 0],
            ['group' => 'Assets', 'name' => 'Nabil Bank Account', 'code' => '1200', 'opening_balance' => 0],
            ['group' => 'Assets', 'name' => 'Accounts Receivable', 'code' => '1300', 'opening_balance' => 0],
            ['group' => 'Assets', 'name' => 'Inventory - Raw Materials', 'code' => '1400', 'opening_balance' => 0],
            // Liabilities
            ['group' => 'Liabilities', 'name' => 'Accounts Payable', 'code' => '2100', 'opening_balance' => 0],
            ['group' => 'Liabilities', 'name' => 'VAT Payable', 'code' => '2200', 'opening_balance' => 0],
            ['group' => 'Liabilities', 'name' => 'Service Charge Payable', 'code' => '2300', 'opening_balance' => 0],
            // Equity
            ['group' => 'Equity', 'name' => "Owner's Capital", 'code' => '3100', 'opening_balance' => 0],
            ['group' => 'Equity', 'name' => 'Retained Earnings', 'code' => '3200', 'opening_balance' => 0],
            // Income
            ['group' => 'Income', 'name' => 'Sales Revenue', 'code' => '4100', 'opening_balance' => 0],
            ['group' => 'Income', 'name' => 'Service Charge Income', 'code' => '4200', 'opening_balance' => 0],
            // Expenses
            ['group' => 'Expenses', 'name' => 'Cost of Goods Sold (COGS)', 'code' => '5100', 'opening_balance' => 0],
            ['group' => 'Expenses', 'name' => 'Rent Expense', 'code' => '5200', 'opening_balance' => 0],
            ['group' => 'Expenses', 'name' => 'Utilities Expense', 'code' => '5300', 'opening_balance' => 0],
            ['group' => 'Expenses', 'name' => 'Staff Salaries', 'code' => '5400', 'opening_balance' => 0],
            ['group' => 'Expenses', 'name' => 'Wastage Expense', 'code' => '5800', 'opening_balance' => 0],
        ];

        $createdAccounts = [];
        foreach ($accountsData as $accountData) {
            $createdAccounts[$accountData['name']] = Account::updateOrCreate(
                ['code' => $accountData['code']],
                [
                    'account_group_id' => $createdGroups[$accountData['group']]->id,
                    'name' => $accountData['name'],
                    'opening_balance' => $accountData['opening_balance'],
                    'is_active' => true,
                ]
            );
        }

        // ---------------------------------------------------------
        // 5. BANK ACCOUNTS (NEW ADDITION)
        // ---------------------------------------------------------
        BankAccount::updateOrCreate(
            ['account_id' => $createdAccounts['Nabil Bank Account']->id],
            [
                'bank_name' => 'Nabil Bank Limited',
                'account_number' => '0123456789012',
                'branch_name' => 'New Road Branch',
                'account_holder_name' => 'Main Branch Restaurant',
                'swift_code' => 'NBLNNPKA',
                'is_active' => true,
            ]
        );

        // ---------------------------------------------------------
        // 6. EXPENSE CATEGORIES (GLOBAL)
        // ---------------------------------------------------------
        $expenseCategories = ['Rent', 'Utilities', 'Salaries', 'Maintenance', 'Marketing', 'Wastage', 'Miscellaneous'];
        foreach ($expenseCategories as $categoryName) {
            ExpenseCategory::updateOrCreate(
                ['name' => $categoryName],
                ['is_active' => true]
            );
        }

        // ---------------------------------------------------------
        // 7. MAIN BRANCH SPECIFIC DATA (Period, Journals, Expenses)
        // ---------------------------------------------------------
        $this->seedForBranch($branch, $user, $cashMethod, $createdAccounts);

        // ---------------------------------------------------------
        // 8. TRIAL BALANCE VERIFICATION
        // ---------------------------------------------------------
        $totalDebit = JournalEntryLine::whereHas('journalEntry', fn ($q) => $q->where('branch_id', $branch->id)->where('status', 'posted'))->sum('debit');
        $totalCredit = JournalEntryLine::whereHas('journalEntry', fn ($q) => $q->where('branch_id', $branch->id)->where('status', 'posted'))->sum('credit');

        if (abs($totalDebit - $totalCredit) > 0.01) {
            $this->command->error("❌ Main Branch Trial Balance mismatch! Debit: {$totalDebit}, Credit: {$totalCredit}");
        } else {
            $this->command->info("✅ Main Branch Trial Balance balanced: Total Debit = Total Credit = Rs. " . number_format($totalDebit, 2));
        }

        $this->command->info("✅ Main Branch Chart of Accounts, Financial Period, Journal Entries ra Expenses Successfully Seeded!");
    }

    // =========================================================
    // MAIN BRANCH DATA SEEDING
    // =========================================================
    private function seedForBranch(Branch $branch, User $user, PaymentMethod $cashMethod, array $accounts): void
    {
        $today = Carbon::today();
        $currentYear = $today->year;

        // 1. FINANCIAL PERIOD
        $financialPeriod = FinancialPeriod::updateOrCreate(
            ['branch_id' => $branch->id, 'name' => "FY {$currentYear}"],
            [
                'start_date' => Carbon::create($currentYear, 1, 1),
                'end_date' => Carbon::create($currentYear, 12, 31),
                'status' => 'open',
            ]
        );

        DB::transaction(function () use ($branch, $user, $cashMethod, $accounts, $today, $financialPeriod) {

            // 2. JOURNAL ENTRY #1: OWNER INVESTED CAPITAL
            $this->createJournalEntry(
                branch: $branch,
                user: $user,
                financialPeriodId: $financialPeriod->id,
                entryNo: 'JE-' . $today->format('Ymd') . '-0001',
                date: $today,
                description: 'Additional capital introduced by owner in cash',
                lines: [
                    ['account' => 'Cash in Hand', 'debit' => 100000.00, 'credit' => 0, 'description' => 'Cash received from owner'],
                    ['account' => "Owner's Capital", 'debit' => 0, 'credit' => 100000.00, 'description' => 'Capital contribution'],
                ],
                accounts: $accounts
            );

            // 3. JOURNAL ENTRY #2: RENT PAID
            $this->createJournalEntry(
                branch: $branch,
                user: $user,
                financialPeriodId: $financialPeriod->id,
                entryNo: 'JE-' . $today->format('Ymd') . '-0002',
                date: $today,
                description: 'Monthly shop rent paid',
                lines: [
                    ['account' => 'Rent Expense', 'debit' => 25000.00, 'credit' => 0, 'description' => 'Shop rent'],
                    ['account' => 'Cash in Hand', 'debit' => 0, 'credit' => 25000.00, 'description' => 'Rent paid'],
                ],
                accounts: $accounts
            );

            // 4. EXPENSE: UTILITIES (Auto-JE Simulation)
            $utilitiesCategory = ExpenseCategory::where('name', 'Utilities')->first();
            
            $expense = Expense::updateOrCreate(
                ['expense_no' => 'EXP-' . $today->format('Ymd') . '-B' . $branch->id . '-0001'],
                [
                    'branch_id' => $branch->id,
                    'financial_period_id' => $financialPeriod->id, 
                    'expense_category_id' => $utilitiesCategory->id,
                    'account_id' => $accounts['Utilities Expense']->id,
                    'expense_date' => $today,
                    'amount' => 3500.00,
                    'payment_method_id' => $cashMethod->id,
                    'description' => 'Monthly electricity and water bill',
                    'status' => 'paid',
                    'approved_by' => $user->id, 
                ]
            );

            // 5. JOURNAL ENTRY #3: AUTO-GENERATED FOR UTILITIES EXPENSE
            $this->createJournalEntry(
                branch: $branch,
                user: $user,
                financialPeriodId: $financialPeriod->id,
                entryNo: 'JE-EXP-' . $today->format('Ymd') . '-0001',
                date: $today,
                description: "Auto-JE for Expense: {$expense->expense_no}",
                lines: [
                    ['account' => 'Utilities Expense', 'debit' => 3500.00, 'credit' => 0, 'description' => 'Utility bill'],
                    ['account' => 'Cash in Hand', 'debit' => 0, 'credit' => 3500.00, 'description' => 'Cash paid'],
                ],
                accounts: $accounts,
                reference: ['type' => Expense::class, 'id' => $expense->id] // Morph relation
            );

            // 6. OPENING BALANCE SAMPLE (Optional but good for testing)
            OpeningBalance::updateOrCreate(
                [
                    'branch_id' => $branch->id,
                    'account_id' => $accounts['Accounts Receivable']->id,
                    'party_type' => 'customer', // Ensure you have a customer with ID 1, or change to null if party is nullable
                    'party_id' => 1, 
                ],
                [
                    'amount' => 15000.00,
                    'type' => 'receivable',
                    'as_of_date' => $today,
                    'remarks' => 'Opening balance from previous system',
                ]
            );

        });
    }

    // =========================================================
    // HELPER: CREATE JOURNAL ENTRY
    // =========================================================
    private function createJournalEntry(
        Branch $branch,
        User $user,
        int $financialPeriodId,
        string $entryNo,
        Carbon $date,
        string $description,
        array $lines,
        array $accounts,
        ?array $reference = null
    ): JournalEntry {
        
        $totalDebit = collect($lines)->sum('debit');
        $totalCredit = collect($lines)->sum('credit');

        if (abs($totalDebit - $totalCredit) > 0.01) {
            throw new \RuntimeException("Journal Entry '{$entryNo}' is unbalanced! Debit: {$totalDebit}, Credit: {$totalCredit}");
        }

        $journalEntry = JournalEntry::updateOrCreate(
            ['entry_no' => $entryNo],
            [
                'branch_id' => $branch->id,
                'financial_period_id' => $financialPeriodId, 
                'entry_date' => $date->toDateString(),
                'description' => $description,
                'reference_type' => $reference['type'] ?? null,
                'reference_id' => $reference['id'] ?? null,
                'status' => 'posted',
                'created_by' => $user->id,
                'posted_by' => $user->id, 
                'posted_at' => now(),     
            ]
        );

        foreach ($lines as $line) {
            $account = $accounts[$line['account']] ?? null;

            if (!$account) {
                throw new \RuntimeException("Account not found: {$line['account']}");
            }

            JournalEntryLine::updateOrCreate(
                [
                    'journal_entry_id' => $journalEntry->id,
                    'account_id' => $account->id,
                ],
                [
                    'debit' => $line['debit'],
                    'credit' => $line['credit'],
                    'description' => $line['description'] ?? null,
                ]
            );
        }

        return $journalEntry;
    }
}