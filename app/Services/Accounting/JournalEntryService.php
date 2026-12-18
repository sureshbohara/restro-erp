<?php

namespace App\Services\Accounting;

use App\Models\Accounting\JournalEntry;
use App\Models\Accounting\JournalEntryLine;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Exception;

class JournalEntryService extends BaseService
{
    protected function model(): string
    {
        return JournalEntry::class;
    }

    public function createEntry(array $data): JournalEntry
    {
        return DB::transaction(function () use ($data) {
            if (empty($data['financial_period_id'])) {
                throw new Exception('Financial Period is required. Please ensure an open Financial Period exists for this branch and date.');
            }

            $entryNo = 'JE-' . now()->format('Ymd') . '-' . strtoupper(substr(uniqid(), -6));

            $entry = JournalEntry::create([
                'branch_id'           => $data['branch_id'],
                'financial_period_id' => $data['financial_period_id'],
                'entry_no'            => $entryNo,
                'entry_date'          => $data['entry_date'],
                'description'         => $data['description'] ?? null,
                'reference_type'      => $data['reference_type'] ?? null,
                'reference_id'        => $data['reference_id'] ?? null,
                'status'              => $data['status'] ?? 'draft',
                'created_by'          => Auth::id(),
                'posted_by'           => $data['posted_by'] ?? null,
                'posted_at'           => $data['posted_at'] ?? null,
            ]);

            foreach ($data['lines'] as $line) {
                JournalEntryLine::create([
                    'journal_entry_id' => $entry->id,
                    'account_id'       => $line['account_id'],
                    'debit'            => $line['debit'] ?? 0,
                    'credit'           => $line['credit'] ?? 0,
                    'description'      => $line['description'] ?? null,
                ]);
            }

            return $entry->fresh([
                'lines.account.group', 
                'branch', 
                'financialPeriod', 
                'creator'
            ]);
        });
    }

    public function updateEntry(JournalEntry $entry, array $data): JournalEntry
    {
        return DB::transaction(function () use ($entry, $data) {
            $entry->update([
                'financial_period_id' => $data['financial_period_id'],
                'entry_date'          => $data['entry_date'],
                'description'         => $data['description'] ?? null,
            ]);

            $entry->lines()->delete();

            foreach ($data['lines'] as $line) {
                JournalEntryLine::create([
                    'journal_entry_id' => $entry->id,
                    'account_id'       => $line['account_id'],
                    'debit'            => $line['debit'] ?? 0,
                    'credit'           => $line['credit'] ?? 0,
                    'description'      => $line['description'] ?? null,
                ]);
            }

            return $entry->fresh(['lines.account.group', 'branch', 'financialPeriod']);
        });
    }

    public function postEntry(JournalEntry $entry): JournalEntry
    {
        return DB::transaction(function () use ($entry) {
            if ($entry->status !== 'draft') {
                throw new Exception('Only draft entries can be posted.');
            }

            $debit = $entry->lines()->sum('debit');
            $credit = $entry->lines()->sum('credit');
            if (abs($debit - $credit) > 0.01) {
                throw new Exception('Journal Entry is not balanced. Debit must equal Credit.');
            }

            if ($entry->financialPeriod->status !== 'open') {
                throw new Exception('Cannot post to a closed financial period.');
            }

            $entry->update([
                'status'    => 'posted',
                'posted_by' => Auth::id(),
                'posted_at' => now(),
            ]);

            return $entry->fresh();
        });
    }

    public function voidEntry(JournalEntry $entry): JournalEntry
    {
        return DB::transaction(function () use ($entry) {
            if ($entry->status === 'void') {
                throw new Exception('Entry is already voided.');
            }

            if ($entry->status === 'draft') {
                $entry->lines()->delete();
                $entry->delete();
                return $entry;
            }

            $entry->update(['status' => 'void']);
            return $entry->fresh();
        });
    }
}