<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Kitchen\KitchenOrder;
use App\Models\Kitchen\PreparationCounter;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class KitchenReportController extends Controller
{
    
    public function performance(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

        $counters = PreparationCounter::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_active', true)
            ->select('id', 'name')
            ->get()
            ->map(function ($counter) use ($branchId, $from, $to) {
                $kots = KitchenOrder::when($branchId, fn($q) => $q->where('branch_id', $branchId))
                    ->where('preparation_counter_id', $counter->id)
                    ->whereBetween('created_at', [$from, $to]);

                $counter->total_kots = $kots->count();
                $counter->served_kots = $kots->where('status', 'served')->count();
                $counter->cancelled_kots = $kots->where('status', 'cancelled')->count();

                $avgTime = $kots->whereNotNull('started_at')
                    ->whereNotNull('ready_at')
                    ->get()
                    ->avg(function ($kot) {
                        return $kot->started_at->diffInMinutes($kot->ready_at);
                    });

                $counter->avg_preparation_time = round($avgTime ?? 0, 1);

                return $counter;
            });

        $summary = [
            'total_kots' => $counters->sum('total_kots'),
            'served_kots' => $counters->sum('served_kots'),
            'cancelled_kots' => $counters->sum('cancelled_kots'),
            'avg_time' => round($counters->avg('avg_preparation_time'), 1),
        ];

        return Inertia::render('Reports/Kitchen/Performance', [
            'filters' => compact('from', 'to'),
            'counters' => $counters,
            'summary' => $summary,
        ]);
    }
}