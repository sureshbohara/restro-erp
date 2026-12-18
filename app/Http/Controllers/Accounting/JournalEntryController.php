<?php

namespace App\Http\Controllers\Accounting;

use App\Http\Controllers\Controller;
use App\Http\Requests\Accounting\JournalEntryRequest;
use App\Models\Accounting\JournalEntry;
use App\Models\Accounting\Account;
use App\Models\Accounting\FinancialPeriod;
use App\Models\Branch\Branch;
use App\Services\Accounting\JournalEntryService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class JournalEntryController extends Controller
{
    public function __construct(protected JournalEntryService $service) 
    {
    }

    public function index(Request $request): Response
    {
        $query = JournalEntry::with([
            'branch', 
            'financialPeriod', 
            'creator', 
            'poster',
            'lines'
        ]);

        if ($request->filled('search')) {
            $query->where('entry_no', 'like', '%' . $request->search . '%');
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('branch_id')) {
            $query->where('branch_id', $request->branch_id);
        }

        $entries = $query->orderByDesc('created_at')->paginate(20);

        $branches = Branch::where('status', 'active')
            ->get(['id', 'name']);

        return Inertia::render('Accounting/JournalEntries/Index', [
            'entries' => $entries,
            'filters' => $request->only(['search', 'status', 'branch_id']),
            'branches' => $branches,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Accounting/JournalEntries/Form', [
            'entry' => null,
            'dropdownData' => $this->getDropdownData(),
        ]);
    }

    public function store(JournalEntryRequest $request){
        $entry = $this->service->createEntry($request->validated());

        return redirect()
            ->route('accounting.journal-entries.show', $entry->id)
            ->with('success', 'Journal Entry created successfully as Draft.');
    }

    public function show(JournalEntry $journalEntry): Response
    {
        $journalEntry->load([
            'lines.account.group', 
            'branch', 
            'financialPeriod', 
            'creator', 
            'poster',
            'reference'
        ]);

        return Inertia::render('Accounting/JournalEntries/Show', [
            'entry' => $journalEntry,
        ]);
    }

    public function edit(JournalEntry $journalEntry): Response
    {
        if ($journalEntry->status !== 'draft') {
            return redirect()
                ->route('accounting.journal-entries.show', $journalEntry->id)
                ->with('error', 'Only draft entries can be edited.');
        }
        $journalEntry->load('lines');
        return Inertia::render('Accounting/JournalEntries/Form', [
            'entry' => $journalEntry,
            'dropdownData' => $this->getDropdownData(),
        ]);
    }

    public function update(JournalEntryRequest $request, JournalEntry $journalEntry){
        if ($journalEntry->status !== 'draft') {
            return back()->with('error', 'Only draft entries can be updated.');
        }
        $updatedEntry = $this->service->updateEntry($journalEntry, $request->validated());
        return redirect()
            ->route('accounting.journal-entries.show', $updatedEntry->id)
            ->with('success', 'Journal Entry updated successfully.');
    }

    public function destroy(JournalEntry $journalEntry){
        $this->service->delete($journalEntry);
        return back()->with('success', 'Journal Entry deleted successfully.');
    }

    public function post(JournalEntry $journalEntry){
        try {
            $this->service->postEntry($journalEntry);
            return back()->with('success', 'Journal Entry posted successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function void(JournalEntry $journalEntry){
        try {
            $this->service->voidEntry($journalEntry);
            return back()->with('success', 'Journal Entry voided successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    private function getDropdownData(): array
    {
        $accounts = Account::where('is_active', true)
            ->with('group')
            ->get()
            ->map(function ($account) {
                return [
                    'value' => $account->id,
                    'label' => $account->code . ' - ' . $account->name . ' (' . $account->group->name . ')',
                    'type' => $account->group->type,
                ];
            });

        $periods = FinancialPeriod::where('status', 'open')
            ->orderByDesc('start_date')
            ->get(['id', 'name']);

        $branches = Branch::where('status', 'active')
            ->get(['id', 'name']);

        return [
            'accounts' => $accounts,
            'financial_periods' => $periods,
            'branches' => $branches,
        ];
    }
}