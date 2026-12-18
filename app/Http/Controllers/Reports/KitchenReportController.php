<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Kitchen\KitchenOrder;
use App\Models\Kitchen\PreparationCounter;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class KitchenReportController extends Controller
{
    private function dateRange(Request $request): array
    {
        $request->validate([
            'from' => 'nullable|date',
            'to'   => 'nullable|date|after_or_equal:from',
        ]);

        return [
            $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d')),
            $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d')),
        ];
    }

    
    private function getKotStats($branchId, string $from, string $to){
        $kots = KitchenOrder::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->select(
                'preparation_counter_id',
                'status',
                'started_at',
                'ready_at'
            )
            ->get();
        return $kots->groupBy('preparation_counter_id')->map(function ($group) {
            $withTime = $group->filter(fn($k) => $k->started_at && $k->ready_at);

            $avgTime = $withTime->count() > 0
                ? $withTime->avg(fn($k) => $k->started_at->diffInMinutes($k->ready_at))
                : 0;
            return (object) [
                'total_kots'     => $group->count(),
                'served_kots'    => $group->where('status', 'served')->count(),
                'cancelled_kots' => $group->where('status', 'cancelled')->count(),
                'avg_time'       => round($avgTime, 1),
            ];
        });
    }

    public function performance(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);
        $kotStats = $this->getKotStats($branchId, $from, $to);
        $counters = PreparationCounter::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_active', true)
            ->select('id', 'name')
            ->get()
            ->map(function ($counter) use ($kotStats) {
                $stats = $kotStats->get($counter->id);

                $counter->total_kots           = (int) ($stats->total_kots ?? 0);
                $counter->served_kots          = (int) ($stats->served_kots ?? 0);
                $counter->cancelled_kots       = (int) ($stats->cancelled_kots ?? 0);
                $counter->avg_preparation_time = (float) ($stats->avg_time ?? 0);

                return $counter;
            });
        $summary = [
            'total_kots'     => $counters->sum('total_kots'),
            'served_kots'    => $counters->sum('served_kots'),
            'cancelled_kots' => $counters->sum('cancelled_kots'),
            'avg_time'       => round($counters->avg('avg_preparation_time') ?? 0, 1),
        ];
        return Inertia::render('Reports/Kitchen/Performance', [
            'filters'  => compact('from', 'to'),
            'counters' => $counters,
            'summary'  => $summary,
        ]);
    }

    public function performanceExport(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);
        $kotStats = $this->getKotStats($branchId, $from, $to);
        $counters = PreparationCounter::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_active', true)
            ->select('id', 'name')
            ->get()
            ->map(function ($counter) use ($kotStats) {
                $stats = $kotStats->get($counter->id);
                $counter->total_kots           = (int) ($stats->total_kots ?? 0);
                $counter->served_kots          = (int) ($stats->served_kots ?? 0);
                $counter->cancelled_kots       = (int) ($stats->cancelled_kots ?? 0);
                $counter->avg_preparation_time = (float) ($stats->avg_time ?? 0);
                return $counter;
            });
        $filename = 'kitchen_performance_' . Carbon::now()->format('Ymd_His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];
        $callback = function () use ($counters) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Counter', 'Total KOTs', 'Served', 'Cancelled', 'Avg Prep (min)']);
            foreach ($counters as $c) {
                fputcsv($file, [
                    $c->name,
                    $c->total_kots,
                    $c->served_kots,
                    $c->cancelled_kots,
                    $c->avg_preparation_time,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}