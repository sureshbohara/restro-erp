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
    public function performance(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

        $deliveries = Delivery::when($branchId, fn($q) => $q->whereHas('order', fn($oq) => $oq->where('branch_id', $branchId)))
            ->whereBetween('created_at', [$from, $to])
            ->with(['rider', 'zone', 'order:id,order_no,total_amount'])
            ->orderByDesc('created_at')
            ->get();

        $riders = Rider::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->select('id', 'name', 'phone', 'vehicle_no')
            ->get()
            ->map(function ($rider) use ($branchId, $from, $to) {
                $rider->total_deliveries = Delivery::where('rider_id', $rider->id)
                    ->whereBetween('created_at', [$from, $to])
                    ->count();

                $rider->delivered = Delivery::where('rider_id', $rider->id)
                    ->whereBetween('created_at', [$from, $to])
                    ->where('status', 'delivered')
                    ->count();

                return $rider;
            })
            ->sortByDesc('total_deliveries')
            ->values();

        $summary = [
            'total_deliveries' => $deliveries->count(),
            'delivered' => $deliveries->where('status', 'delivered')->count(),
            'pending' => $deliveries->where('status', 'pending')->count(),
            'on_way' => $deliveries->where('status', 'on_way')->count(),
            'cancelled' => $deliveries->where('status', 'cancelled')->count(),
            'total_charge' => $deliveries->sum('delivery_charge'),
            'active_riders' => $riders->count(),
        ];

        return Inertia::render('Reports/Delivery/Performance', [
            'filters' => compact('from', 'to'),
            'deliveries' => $deliveries,
            'riders' => $riders,
            'summary' => $summary,
        ]);
    }
}