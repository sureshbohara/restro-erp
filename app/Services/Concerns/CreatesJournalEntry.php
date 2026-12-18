<?php

namespace App\Services\Concerns;

use App\Models\Accounting\Account;
use App\Models\Accounting\JournalEntry;
use App\Models\Accounting\FinancialPeriod;
use App\Services\Accounting\JournalEntryService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

trait CreatesJournalEntry
{
    protected function createJournalEntry(
        Model $reference,
        array $linesConfig,
        array $meta = []
    ): ?JournalEntry {

  
        $branchId = $meta['branch_id'] 
                  ?? $reference->branch_id 
                  ?? ($reference->store?->branch_id ?? 0)
                  ?? ($reference->purchaseOrder?->branch_id ?? 0);

        $exists = JournalEntry::where('branch_id', $branchId)
            ->where('reference_type', $reference::class)
            ->where('reference_id', $reference->id)
            ->whereIn('status', ['draft', 'posted'])
            ->exists();

        if ($exists) {
            Log::info('Journal Entry already exists, skipping.', [
                'reference_type' => $reference::class,
                'reference_id'   => $reference->id,
            ]);
            return null;
        }

        $lines = $this->buildJournalLines($linesConfig);

        if (empty($lines)) {
            throw ValidationException::withMessages([
                'lines' => 'Journal entry lines empty. Check account codes.',
            ]);
        }

        $payload = [
            'branch_id'           => $branchId,
            'financial_period_id' => $meta['financial_period_id'] ?? $this->resolveOpenPeriodId($branchId, $meta['entry_date'] ?? now()),
            'entry_date'          => $meta['entry_date'] ?? now()->toDateString(),
            'description'         => $meta['description'] ?? ('Auto-JE: ' . class_basename($reference) . ' #' . $reference->id),
            'reference_type'      => $reference::class,
            'reference_id'        => $reference->id,
            'status'              => $meta['status'] ?? 'posted',
            'posted_by'           => Auth::id(),
            'posted_at'           => now(),
            'lines'               => $lines,
        ];

        $jeService = app(JournalEntryService::class);
        return $jeService->createEntry($payload);
    }

    protected function buildJournalLines(array $linesConfig): array
    {
        $lines = [];

        foreach ($linesConfig as $row) {
            $accountCode = $row['account_code'] ?? null;
            $debit       = (float) ($row['debit'] ?? 0);
            $credit      = (float) ($row['credit'] ?? 0);

            if (!$accountCode || ($debit <= 0 && $credit <= 0)) {
                continue;
            }

            $account = Account::where('code', $accountCode)
                ->where('is_active', true)
                ->first();

            if (!$account) {
                throw ValidationException::withMessages([
                    'account' => "Account with code '{$accountCode}' not found or inactive.",
                ]);
            }

            $lines[] = [
                'account_id'  => $account->id,
                'description' => $row['description'] ?? null,
                'debit'       => $debit,
                'credit'      => $credit,
            ];
        }

        return $lines;
    }

    protected function resolveOpenPeriodId(int $branchId, $date): int
    {
        $periodId = FinancialPeriod::where('branch_id', $branchId)
            ->where('status', 'open')
            ->where('start_date', '<=', $date)
            ->where('end_date', '>=', $date)
            ->value('id');

        if (!$periodId) {
            throw new \Exception("No open Financial Period found for Branch ID {$branchId} on date {$date}. Please create and open a Financial Period in Accounting settings first.");
        }

        return (int) $periodId;
    }

    protected function reverseJournalEntry(Model $reference): void
    {
        $branchId = $meta['branch_id'] 
                  ?? $reference->branch_id 
                  ?? ($reference->store?->branch_id ?? 0)
                  ?? ($reference->purchaseOrder?->branch_id ?? 0);

        $entry = JournalEntry::where('branch_id', $branchId)
            ->where('reference_type', $reference::class)
            ->where('reference_id', $reference->id)
            ->whereIn('status', ['draft', 'posted'])
            ->first();

        if (!$entry) {
            return;
        }

        $jeService = app(JournalEntryService::class);

        if ($entry->status === 'posted') {
            $jeService->voidEntry($entry);
        } else {
            $entry->lines()->delete();
            $entry->delete();
        }
    }
}