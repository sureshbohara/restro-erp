<?php

namespace App\Services\Accounting;

use App\Models\Accounting\FinancialPeriod;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class FinancialPeriodService extends BaseService
{
    protected array $searchable = ['name'];
    protected array $filterable = ['branch_id', 'status'];
    protected array $relations = ['branch', 'closedBy'];
    protected string $statusColumn = 'status';

    protected function model(): string
    {
        return FinancialPeriod::class;
    }

    public function closePeriod(FinancialPeriod $period): FinancialPeriod
    {
        if (!$period->isOpen()) {
            throw new \Exception('Period is already closed.');
        }

        $period->update([
            'status' => 'closed',
            'closed_by' => Auth::id(),
            'closed_at' => now(),
        ]);

        return $period->fresh();
    }

    public function reopenPeriod(FinancialPeriod $period): FinancialPeriod
    {
        if ($period->isOpen()) {
            throw new \Exception('Period is already open.');
        }

        $period->update([
            'status' => 'open',
            'closed_by' => null,
            'closed_at' => null,
        ]);

        return $period->fresh();
    }

    public function getActivePeriods(int $branchId): array
    {
        return FinancialPeriod::where('branch_id', $branchId)
            ->where('status', 'open')
            ->orderByDesc('start_date')
            ->get(['id', 'name', 'start_date', 'end_date'])
            ->map(fn($p) => [
                'value' => $p->id,
                'label' => $p->name . ' (' . $p->start_date . ' to ' . $p->end_date . ')',
            ])
            ->toArray();
    }
}