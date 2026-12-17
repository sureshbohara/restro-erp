<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Inventory\Item;
use App\Models\Inventory\InventoryBatch;
use App\Models\Inventory\Wastage;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class InventoryReportController extends Controller
{
   
    public function stock(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;

        $items = Item::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_active', true)
            ->with(['unit'])
            ->withSum(['batches as current_stock'], 'quantity')
            ->select('id', 'sku', 'name', 'category', 'reorder_level', 'average_cost')
            ->orderBy('name')
            ->get()
            ->map(function ($item) {
                $item->stock_status = $item->current_stock <= $item->reorder_level
                    ? 'low'
                    : ($item->current_stock == 0 ? 'out' : 'ok');

                $item->stock_value = $item->current_stock * $item->average_cost;

                return $item;
            });

        $summary = [
            'total_items' => $items->count(),
            'low_stock' => $items->where('stock_status', 'low')->count(),
            'out_of_stock' => $items->where('stock_status', 'out')->count(),
            'total_value' => $items->sum('stock_value'),
        ];

        return Inertia::render('Reports/Inventory/Stock', [
            'items' => $items,
            'summary' => $summary,
        ]);
    }

  
    public function wastage(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

        $wastages = Wastage::with(['item', 'store', 'creator'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('wastage_date', [$from, $to])
            ->orderByDesc('wastage_date')
            ->get();

        $summary = [
            'total_wastage' => $wastages->count(),
            'total_cost' => $wastages->sum('cost'),
            'by_type' => $wastages->groupBy('type')->map->count(),
            'top_items' => $wastages->groupBy('item_id')
                ->map(fn($group) => [
                    'name' => $group->first()->item?->name,
                    'quantity' => $group->sum('quantity'),
                    'cost' => $group->sum('cost'),
                ])
                ->sortByDesc('cost')
                ->take(5)
                ->values(),
        ];

        return Inertia::render('Reports/Inventory/Wastage', [
            'filters' => compact('from', 'to'),
            'wastages' => $wastages,
            'summary' => $summary,
        ]);
    }


    public function export(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;

        $items = Item::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->where('is_active', true)
            ->withSum(['batches as current_stock'], 'quantity')
            ->select('sku', 'name', 'category', 'reorder_level', 'average_cost')
            ->orderBy('name')
            ->get();

        $filename = 'inventory_stock_' . Carbon::now()->format('Ymd_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($items) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['SKU', 'Name', 'Category', 'Current Stock', 'Reorder Level', 'Avg Cost', 'Stock Value']);

            foreach ($items as $item) {
                fputcsv($file, [
                    $item->sku,
                    $item->name,
                    $item->category,
                    $item->current_stock,
                    $item->reorder_level,
                    $item->average_cost,
                    $item->current_stock * $item->average_cost,
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}