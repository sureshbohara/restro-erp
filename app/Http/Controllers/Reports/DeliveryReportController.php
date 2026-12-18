<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Delivery\Delivery;
use App\Models\Delivery\Rider;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DeliveryReportController extends Controller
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

    public function performance(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $deliveries = Delivery::when($branchId, fn($q) => $q->whereHas('order', fn($oq) => $oq->where('branch_id', $branchId)))
            ->whereBetween('created_at', [$from, $to])
            ->with(['rider', 'zone', 'order:id,order_no,total_amount'])
            ->orderByDesc('created_at')
            ->get();

 
        $riderStats = Delivery::when($branchId, fn($q) => $q->whereHas('order', fn($oq) => $oq->where('branch_id', $branchId)))
            ->whereBetween('created_at', [$from, $to])
            ->select(
                'rider_id',
                DB::raw('COUNT(*) as total_deliveries'),
                DB::raw("SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered")
            )
            ->groupBy('rider_id')
            ->get()
            ->keyBy('rider_id');

        $riders = Rider::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->select('id', 'name', 'phone', 'vehicle_no')
            ->get()
            ->map(function ($rider) use ($riderStats) {
                $stats = $riderStats->get($rider->id);
                $rider->total_deliveries = (int) ($stats->total_deliveries ?? 0);
                $rider->delivered        = (int) ($stats->delivered ?? 0);
                return $rider;
            })
            ->sortByDesc('total_deliveries')
            ->values();

        $summary = [
            'total_deliveries' => $deliveries->count(),
            'delivered'        => $deliveries->where('status', 'delivered')->count(),
            'pending'          => $deliveries->where('status', 'pending')->count(),
            'on_way'           => $deliveries->where('status', 'on_way')->count(),
            'cancelled'        => $deliveries->where('status', 'cancelled')->count(),
            'total_charge'     => (float) $deliveries->sum('delivery_charge'),
            'active_riders'    => $riders->count(),
        ];

        return Inertia::render('Reports/Delivery/Performance', [
            'filters'    => compact('from', 'to'),
            'deliveries' => $deliveries,
            'riders'     => $riders,
            'summary'    => $summary,
        ]);
    }

    public function performanceExport(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $deliveries = Delivery::when($branchId, fn($q) => $q->whereHas('order', fn($oq) => $oq->where('branch_id', $branchId)))
            ->whereBetween('created_at', [$from, $to])
            ->with(['rider:id,name,phone', 'zone:id,name', 'order:id,order_no,total_amount'])
            ->orderByDesc('created_at')
            ->get();

        $filename = 'delivery_performance_' . Carbon::now()->format('Ymd_His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($deliveries) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Order No', 'Date', 'Rider', 'Zone', 'Status', 'Charge', 'Order Total']);

            foreach ($deliveries as $d) {
                fputcsv($file, [
                    $d->order?->order_no ?? 'N/A',
                    $d->created_at->format('Y-m-d H:i'),
                    $d->rider?->name ?? 'Unassigned',
                    $d->zone?->name ?? '—',
                    $d->status,
                    $d->delivery_charge,
                    $d->order?->total_amount ?? 0,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}