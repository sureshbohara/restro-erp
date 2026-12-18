<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Accounting\Account;
use App\Models\Accounting\JournalEntry;
use App\Models\Accounting\OpeningBalance;
use App\Models\Branch\Branch;
use App\Models\CRM\Customer;
use App\Models\Purchase\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AccountingReportController extends Controller
{
    
    public function index()
    {
        return Inertia::render('Accounting/Reports/Index');
    }

    public function trialBalance(Request $request)
    {
        $branchId = $request->input('branch_id');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $accounts = Account::where('is_active', true)->with('group')->orderBy('code')->get();
        $reportData = [];
        $totals = ['opening_debit' => 0, 'opening_credit' => 0, 'debit' => 0, 'credit' => 0, 'closing_debit' => 0, 'closing_credit' => 0];

        foreach ($accounts as $account) {
            $movement = DB::table('journal_entry_lines')
                ->join('journal_entries', 'journal_entry_lines.journal_entry_id', '=', 'journal_entries.id')
                ->where('journal_entry_lines.account_id', $account->id)
                ->where('journal_entries.status', 'posted')
                ->when($branchId, fn($q) => $q->where('journal_entries.branch_id', $branchId))
                ->when($startDate, fn($q) => $q->where('journal_entries.entry_date', '>=', $startDate))
                ->when($endDate, fn($q) => $q->where('journal_entries.entry_date', '<=', $endDate))
                ->selectRaw('SUM(debit) as total_debit, SUM(credit) as total_credit')
                ->first();

            $debit = (float) ($movement->total_debit ?? 0);
            $credit = (float) ($movement->total_credit ?? 0);
            $opening = (float) $account->opening_balance;
            $groupType = $account->group?->type;

            if ($debit == 0 && $credit == 0 && $opening == 0) continue;

            $closing = in_array($groupType, ['liability', 'equity', 'income']) 
                ? ($opening + $credit - $debit) 
                : ($opening + $debit - $credit);

            $reportData[] = [
                'code' => $account->code, 'name' => $account->name, 'group_name' => $account->group?->name,
                'opening_balance' => $opening, 'debit' => $debit, 'credit' => $credit, 'closing_balance' => $closing,
            ];

            $totals['debit'] += $debit;
            $totals['credit'] += $credit;
            if ($closing > 0) {
                in_array($groupType, ['liability', 'equity', 'income']) ? $totals['closing_credit'] += $closing : $totals['closing_debit'] += $closing;
            }
        }

        return Inertia::render('Accounting/Reports/TrialBalance', [
            'data' => $reportData, 'totals' => $totals,
            'filters' => $request->only(['branch_id', 'start_date', 'end_date']),
            'branches' => Branch::where('status', 'active')->get(['id', 'name']),
        ]);
    }

    public function profitLoss(Request $request)
    {
        $branchId = $request->input('branch_id');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $accounts = Account::where('is_active', true)->with('group')
            ->whereHas('group', fn($q) => $q->whereIn('type', ['income', 'expense']))
            ->orderBy('code')->get();

        $reportData = ['income' => [], 'expense' => []];
        $totals = ['income' => 0, 'expense' => 0];

        foreach ($accounts as $account) {
            $movement = DB::table('journal_entry_lines')
                ->join('journal_entries', 'journal_entry_lines.journal_entry_id', '=', 'journal_entries.id')
                ->where('journal_entry_lines.account_id', $account->id)
                ->where('journal_entries.status', 'posted')
                ->when($branchId, fn($q) => $q->where('journal_entries.branch_id', $branchId))
                ->when($startDate, fn($q) => $q->where('journal_entries.entry_date', '>=', $startDate))
                ->when($endDate, fn($q) => $q->where('journal_entries.entry_date', '<=', $endDate))
                ->selectRaw('SUM(debit) as total_debit, SUM(credit) as total_credit')
                ->first();

            $debit = (float) ($movement->total_debit ?? 0);
            $credit = (float) ($movement->total_credit ?? 0);
            $netAmount = $account->group->type === 'income' ? ($credit - $debit) : ($debit - $credit);

            if ($netAmount != 0) {
                $reportData[$account->group->type][] = ['code' => $account->code, 'name' => $account->name, 'amount' => $netAmount];
                $totals[$account->group->type] += $netAmount;
            }
        }

        return Inertia::render('Accounting/Reports/ProfitLoss', [
            'data' => $reportData, 
            'totals' => array_merge($totals, ['net_profit' => $totals['income'] - $totals['expense']]),
            'filters' => $request->only(['branch_id', 'start_date', 'end_date']),
            'branches' => Branch::where('status', 'active')->get(['id', 'name']),
        ]);
    }

    public function balanceSheet(Request $request)
    {
        $branchId = $request->input('branch_id');
        $endDate = $request->input('end_date') ?? now()->toDateString();

        $accounts = Account::where('is_active', true)
            ->with('group')
            ->whereHas('group', fn($q) => $q->whereIn('type', ['asset', 'liability', 'equity']))
            ->orderBy('code')
            ->get();

        $reportData = ['asset' => [], 'liability' => [], 'equity' => []];
        $totals = ['asset' => 0, 'liability' => 0, 'equity' => 0];

        foreach ($accounts as $account) {
            $movement = DB::table('journal_entry_lines')
                ->join('journal_entries', 'journal_entry_lines.journal_entry_id', '=', 'journal_entries.id')
                ->where('journal_entry_lines.account_id', $account->id)
                ->where('journal_entries.status', 'posted')
                ->when($branchId, fn($q) => $q->where('journal_entries.branch_id', $branchId))
                ->where('journal_entries.entry_date', '<=', $endDate)
                ->selectRaw('SUM(debit) as total_debit, SUM(credit) as total_credit')
                ->first();

            $debit = (float) ($movement->total_debit ?? 0);
            $credit = (float) ($movement->total_credit ?? 0);
            $opening = (float) $account->opening_balance;
            $groupType = $account->group->type;

            $closing = in_array($groupType, ['liability', 'equity']) 
                ? ($opening + $credit - $debit) 
                : ($opening + $debit - $credit);

            if ($closing != 0 || $opening != 0) {
                $reportData[$groupType][] = [
                    'code' => $account->code,
                    'name' => $account->name,
                    'amount' => $closing,
                ];
                $totals[$groupType] += $closing;
            }
        }

        return Inertia::render('Accounting/Reports/BalanceSheet', [
            'data' => $reportData,
            'totals' => $totals,
            'filters' => $request->only(['branch_id', 'end_date']),
            'branches' => Branch::where('status', 'active')->get(['id', 'name']),
        ]);
    }

    public function generalLedger(Request $request)
    {
        $accountId = $request->input('account_id');
        $branchId = $request->input('branch_id');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $transactions = [];
        $runningBalance = 0;

        if ($accountId) {
            $account = Account::with('group')->find($accountId);
            $runningBalance = (float) $account->opening_balance;

            $lines = DB::table('journal_entry_lines')
                ->join('journal_entries', 'journal_entry_lines.journal_entry_id', '=', 'journal_entries.id')
                ->where('journal_entry_lines.account_id', $accountId)
                ->where('journal_entries.status', 'posted')
                ->when($branchId, fn($q) => $q->where('journal_entries.branch_id', $branchId))
                ->when($startDate, fn($q) => $q->where('journal_entries.entry_date', '>=', $startDate))
                ->when($endDate, fn($q) => $q->where('journal_entries.entry_date', '<=', $endDate))
                ->orderBy('journal_entries.entry_date', 'asc')
                ->orderBy('journal_entries.id', 'asc')
                ->select(
                    'journal_entries.entry_date',
                    'journal_entries.entry_no',
                    'journal_entry_lines.description',
                    'journal_entry_lines.debit',
                    'journal_entry_lines.credit'
                )
                ->get();

            foreach ($lines as $line) {
                $groupType = $account->group->type;
                
                if (in_array($groupType, ['liability', 'equity', 'income'])) {
                    $runningBalance += (float) $line->credit - (float) $line->debit;
                } else {
                    $runningBalance += (float) $line->debit - (float) $line->credit;
                }

                $transactions[] = [
                    'date' => $line->entry_date,
                    'entry_no' => $line->entry_no,
                    'description' => $line->description,
                    'debit' => (float) $line->debit,
                    'credit' => (float) $line->credit,
                    'balance' => $runningBalance,
                ];
            }
        }

        $accounts = Account::where('is_active', true)->orderBy('code')->get(['id', 'code', 'name']);

        return Inertia::render('Accounting/Reports/GeneralLedger', [
            'transactions' => $transactions,
            'account' => $accountId ? Account::find($accountId) : null,
            'accounts' => $accounts,
            'filters' => $request->only(['account_id', 'branch_id', 'start_date', 'end_date']),
            'branches' => Branch::where('status', 'active')->get(['id', 'name']),
        ]);
    }

    public function accountStatement(Request $request)
    {
        $partyType = $request->input('party_type'); 
        $partyId = $request->input('party_id');
        $branchId = $request->input('branch_id');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        $transactions = [];
        $runningBalance = 0;

        if ($partyType && $partyId) {
            $openingBalance = OpeningBalance::where('branch_id', $branchId)
                ->where('party_type', $partyType)
                ->where('party_id', $partyId)
                ->where('as_of_date', '<=', $startDate ?: now())
                ->orderBy('as_of_date', 'desc')
                ->first();

            $runningBalance = (float) ($openingBalance->amount ?? 0);
            $isReceivable = $openingBalance ? ($openingBalance->type === 'receivable') : ($partyType === 'customer');


            $modelNamespace = $partyType === 'customer' ? 'App\\Models\\CRM\\Customer' : 'App\\Models\\Purchase\\Supplier';

            $entries = DB::table('journal_entries')
                ->where('reference_type', $modelNamespace) 
                ->where('reference_id', $partyId)
                ->where('status', 'posted')
                ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
                ->when($startDate, fn($q) => $q->where('entry_date', '>=', $startDate))
                ->when($endDate, fn($q) => $q->where('entry_date', '<=', $endDate))
                ->orderBy('entry_date', 'asc')
                ->get(['id', 'entry_date', 'entry_no', 'description']);

            foreach ($entries as $entry) {
                $line = DB::table('journal_entry_lines')
                    ->where('journal_entry_id', $entry->id)
                    ->selectRaw('SUM(debit) as total_debit, SUM(credit) as total_credit')
                    ->first();
                    
                if ($isReceivable) {
                    $runningBalance += (float) $line->total_debit - (float) $line->total_credit;
                } else {
                    $runningBalance += (float) $line->total_credit - (float) $line->total_debit;
                }

                $transactions[] = [
                    'date' => $entry->entry_date,
                    'entry_no' => $entry->entry_no,
                    'description' => $entry->description,
                    'debit' => (float) $line->total_debit,
                    'credit' => (float) $line->total_credit,
                    'balance' => $runningBalance,
                ];
            }
        }

        $parties = $partyType === 'customer' 
            ? \App\Models\CRM\Customer::where('is_active', true)->get(['id', 'name'])
            : \App\Models\Purchase\Supplier::where('status', true)->get(['id', 'name']);

        return Inertia::render('Accounting/Reports/AccountStatement', [
            'transactions' => $transactions,
            'partyName' => $partyId ? ($parties->firstWhere('id', $partyId)?->name ?? 'Unknown') : null,
            'parties' => $parties,
            'filters' => $request->only(['party_type', 'party_id', 'branch_id', 'start_date', 'end_date']),
            'branches' => Branch::where('status', 'active')->get(['id', 'name']),
        ]);
    }
}