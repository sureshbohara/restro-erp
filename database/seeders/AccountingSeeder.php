<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Auth\User;
use App\Models\Master\PaymentMethod;
use App\Models\Accounting\AccountGroup;
use App\Models\Accounting\Account;
use App\Models\Accounting\ExpenseCategory;
use App\Models\Accounting\FinancialPeriod;
use App\Models\Accounting\JournalEntry;
use App\Models\Accounting\JournalEntryLine;
use App\Models\Accounting\Expense;
use Illuminate\Database\Seeder;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AccountingSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Accounting (Chart of Accounts, Journals, Expenses) seeding suru bhayo...");

        $branches = Branch::orderBy('id')->get();
        $user     = User::orderBy('id')->first();
        $cashMethod = PaymentMethod::where('code', 'cash')->first();

        if ($branches->isEmpty() || !$user || !$cashMethod) {
            $this->command->error('❌ Branch, User, wa Payment Method bhetena! Kripaya respective Seeders run garnuhos.');
            return;
        }

        // ---------------------------------------------------------
        // ACCOUNT GROUPS (Chart of Accounts — GLOBAL, branch-independent)
        // ---------------------------------------------------------
        $groups = [
            ['name' => 'Assets',      'code' => '1000', 'type' => 'asset',     'parent_id' => null],
            ['name' => 'Liabilities', 'code' => '2000', 'type' => 'liability', 'parent_id' => null],
            ['name' => 'Equity',      'code' => '3000', 'type' => 'equity',    'parent_id' => null],
            ['name' => 'Income',      'code' => '4000', 'type' => 'income',    'parent_id' => null],
            ['name' => 'Expenses',    'code' => '5000', 'type' => 'expense',   'parent_id' => null],
        ];

        $createdGroups = [];
        foreach ($groups as $g) {
            $createdGroups[$g['name']] = AccountGroup::updateOrCreate(['code' => $g['code']], $g);
        }

        // ---------------------------------------------------------
        //  ACCOUNTS (Ledgers)
        // ---------------------------------------------------------
        $accounts = [
            // Assets
            ['group' => 'Assets',      'name' => 'Cash in Hand',           'code' => '1100', 'opening_balance' => 0],
            ['group' => 'Assets',      'name' => 'Nabil Bank Account',     'code' => '1200', 'opening_balance' => 0],
            ['group' => 'Assets',      'name' => 'Accounts Receivable',    'code' => '1300', 'opening_balance' => 0],
            ['group' => 'Assets',      'name' => 'Inventory - Raw Materials','code' => '1400', 'opening_balance' => 0],

            // Liabilities
            ['group' => 'Liabilities', 'name' => 'Accounts Payable',       'code' => '2100', 'opening_balance' => 0],
            ['group' => 'Liabilities', 'name' => 'VAT Payable',            'code' => '2200', 'opening_balance' => 0],
            ['group' => 'Liabilities', 'name' => 'Service Charge Payable', 'code' => '2300', 'opening_balance' => 0],

            // Equity
            ['group' => 'Equity',      'name' => "Owner's Capital",        'code' => '3100', 'opening_balance' => 0],
            ['group' => 'Equity',      'name' => 'Retained Earnings',      'code' => '3200', 'opening_balance' => 0],

            // Income
            ['group' => 'Income',      'name' => 'Sales Revenue',          'code' => '4100', 'opening_balance' => 0],
            ['group' => 'Income',      'name' => 'Service Charge Income',  'code' => '4200', 'opening_balance' => 0],
            ['group' => 'Income',      'name' => 'Discount Given',         'code' => '4300', 'opening_balance' => 0], // contra-income

            // Expenses
            ['group' => 'Expenses',    'name' => 'Cost of Goods Sold (COGS)','code' => '5100', 'opening_balance' => 0],
            ['group' => 'Expenses',    'name' => 'Rent Expense',           'code' => '5200', 'opening_balance' => 0],
            ['group' => 'Expenses',    'name' => 'Utilities Expense',      'code' => '5300', 'opening_balance' => 0],
            ['group' => 'Expenses',    'name' => 'Staff Salaries',         'code' => '5400', 'opening_balance' => 0],
            ['group' => 'Expenses',    'name' => 'Maintenance Expense',    'code' => '5500', 'opening_balance' => 0],
            ['group' => 'Expenses',    'name' => 'Marketing Expense',      'code' => '5600', 'opening_balance' => 0],
            ['group' => 'Expenses',    'name' => 'Office Supplies',        'code' => '5700', 'opening_balance' => 0],
            ['group' => 'Expenses',    'name' => 'Wastage Expense',        'code' => '5800', 'opening_balance' => 0],
        ];

        $createdAccounts = [];
        foreach ($accounts as $a) {
            $createdAccounts[$a['name']] = Account::updateOrCreate(
                ['code' => $a['code']],
                [
                    'account_group_id' => $createdGroups[$a['group']]->id,
                    'name'             => $a['name'],
                    'opening_balance'  => $a['opening_balance'],
                    'is_active'        => true,
                ]
            );
        }

        // ---------------------------------------------------------
        //  EXPENSE CATEGORIES
        // ---------------------------------------------------------
        $expenseCategories = [
            'Rent', 'Utilities', 'Salaries', 'Maintenance',
            'Marketing', 'Office Supplies', 'Wastage', 'Miscellaneous',
        ];
        foreach ($expenseCategories as $catName) {
            ExpenseCategory::updateOrCreate(['name' => $catName], ['is_active' => true]);
        }

        // ---------------------------------------------------------
        //  FINANCIAL PERIOD (per branch)
        // ---------------------------------------------------------
        foreach ($branches as $branch) {
            $this->seedForBranch($branch, $user, $cashMethod, $createdAccounts);
        }

        // ---------------------------------------------------------
        //  TRIAL BALANCE VERIFICATION
        // ---------------------------------------------------------
        $totalDebit  = JournalEntryLine::whereHas('journalEntry', fn($q) => $q->where('status', 'posted'))->sum('debit');
        $totalCredit = JournalEntryLine::whereHas('journalEntry', fn($q) => $q->where('status', 'posted'))->sum('credit');

        if (abs($totalDebit - $totalCredit) > 0.01) {
            $this->command->error("❌ Trial Balance mismatch! Debit: {$totalDebit}, Credit: {$totalCredit}");
        } else {
            $this->command->info("✅ Trial Balance balanced: Total Debit = Total Credit = Rs. " . number_format($totalDebit, 2));
        }

        $this->command->info("✅ Chart of Accounts, Financial Period, Journal Entries ra Expenses Successfully Seeded!");
    }

    private function seedForBranch(Branch $branch, User $user, PaymentMethod $cashMethod, array $accounts): void
    {
        $today       = Carbon::today();
        $currentYear = $today->year;

        // Financial Period
        FinancialPeriod::updateOrCreate(
            ['branch_id' => $branch->id, 'name' => "FY {$currentYear}"],
            [
                'start_date' => Carbon::create($currentYear, 1, 1),
                'end_date'   => Carbon::create($currentYear, 12, 31),
                'status'     => 'open',
            ]
        );

        DB::transaction(function () use ($branch, $user, $cashMethod, $accounts, $today) {

            // ---------------------------------------------------------
            // JOURNAL ENTRY #1: Owner invested capital
            // ---------------------------------------------------------
            $this->createJournalEntry(
                branch:      $branch,
                user:        $user,
                entryNo:     'JE-' . $today->format('Ymd') . '-0001',
                date:        $today,
                description: 'Additional capital introduced by owner in cash',
                lines: [
                    ['account' => 'Cash in Hand',    'debit' => 100000.00, 'credit' => 0,          'description' => 'Cash received from owner'],
                    ['account' => "Owner's Capital", 'debit' => 0,          'credit' => 100000.00, 'description' => 'Capital contribution'],
                ],
                accounts: $accounts
            );

            // ---------------------------------------------------------
            // JOURNAL ENTRY #2: Rent paid in cash
            // ---------------------------------------------------------
            $this->createJournalEntry(
                branch:      $branch,
                user:        $user,
                entryNo:     'JE-' . $today->format('Ymd') . '-0002',
                date:        $today,
                description: 'Monthly shop rent paid',
                lines: [
                    ['account' => 'Rent Expense', 'debit' => 25000.00, 'credit' => 0,         'description' => 'Shop rent'],
                    ['account' => 'Cash in Hand', 'debit' => 0,         'credit' => 25000.00, 'description' => 'Rent paid'],
                ],
                accounts: $accounts
            );

            // ---------------------------------------------------------
            // JOURNAL ENTRY #3: Sample sale (Cash)
            // ---------------------------------------------------------
            $this->createJournalEntry(
                branch:      $branch,
                user:        $user,
                entryNo:     'JE-' . $today->format('Ymd') . '-0003',
                date:        $today,
                description: 'Sample cash sale with VAT and service charge',
                lines: [
                    ['account' => 'Cash in Hand',           'debit' => 14125.00, 'credit' => 0,        'description' => 'Cash sale received'],
                    ['account' => 'Sales Revenue',          'debit' => 0,        'credit' => 11300.00, 'description' => 'Sale revenue'],
                    ['account' => 'VAT Payable',            'debit' => 0,        'credit' => 1469.00,  'description' => 'VAT 13%'],
                    ['account' => 'Service Charge Income',  'debit' => 0,        'credit' => 1356.00,  'description' => 'Service charge 12% (sample)'],
                ],
                accounts: $accounts
            );

            // ---------------------------------------------------------
            // EXPENSE #1: Utilities (paid in cash)
            // ---------------------------------------------------------
            $utilitiesCategory = ExpenseCategory::where('name', 'Utilities')->first();

            $expense = Expense::updateOrCreate(
                ['expense_no' => 'EXP-' . $today->format('Ymd') . '-B' . $branch->id . '-0001'],
                [
                    'branch_id'           => $branch->id,
                    'expense_category_id' => $utilitiesCategory->id,
                    'account_id'          => $accounts['Utilities Expense']->id,
                    'expense_date'        => $today,
                    'amount'              => 3500.00,
                    'payment_method_id'   => $cashMethod->id,
                    'description'         => 'Monthly electricity and water bill',
                    'status'              => 'paid',
                ]
            );

        
            $this->createJournalEntry(
                branch:      $branch,
                user:        $user,
                entryNo:     'JE-' . $today->format('Ymd') . '-EXP-B' . $branch->id . '-0001',
                date:        $today,
                description: "Expense paid: Utilities ({$expense->expense_no})",
                lines: [
                    ['account' => 'Utilities Expense', 'debit' => 3500.00, 'credit' => 0,        'description' => 'Utility bill'],
                    ['account' => 'Cash in Hand',      'debit' => 0,        'credit' => 3500.00, 'description' => 'Cash paid'],
                ],
                accounts: $accounts
            );
        });
    }

 
    private function createJournalEntry(
        Branch $branch,
        User $user,
        string $entryNo,
        Carbon $date,
        string $description,
        array $lines,
        array $accounts
    ): JournalEntry {
        // ---------------------------------------------------------
        // Balance verification (Critical!)
        // ---------------------------------------------------------
        $totalDebit  = collect($lines)->sum('debit');
        $totalCredit = collect($lines)->sum('credit');

        if (abs($totalDebit - $totalCredit) > 0.01) {
            throw new \RuntimeException(
                "Journal Entry '{$entryNo}' is unbalanced! Debit: {$totalDebit}, Credit: {$totalCredit}"
            );
        }

        $journalEntry = JournalEntry::updateOrCreate(
            ['entry_no' => $entryNo],
            [
                'branch_id'   => $branch->id,
                'entry_date'  => $date->toDateString(),
                'description' => $description,
                'status'      => 'posted',
                'created_by'  => $user->id,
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
                    'account_id'       => $account->id,
                ],
                [
                    'debit'       => $line['debit'],
                    'credit'      => $line['credit'],
                    'description' => $line['description'] ?? null,
                ]
            );
        }

        return $journalEntry;
    }
}