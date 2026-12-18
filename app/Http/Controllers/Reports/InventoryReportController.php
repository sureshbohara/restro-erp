<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Inventory\Item;
use App\Models\Inventory\Wastage;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class InventoryReportController extends Controller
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
                $currentStock = $item->current_stock ?? 0;

                $item->stock_status = $currentStock <= 0
                    ? 'out'
                    : ($currentStock <= $item->reorder_level ? 'low' : 'ok');

                $item->stock_value = $currentStock * $item->average_cost;

                return $item;
            });

        $summary = [
            'total_items'  => $items->count(),
            'low_stock'    => $items->where('stock_status', 'low')->count(),
            'out_of_stock' => $items->where('stock_status', 'out')->count(),
            'total_value'  => (float) $items->sum('stock_value'),
        ];

        return Inertia::render('Reports/Inventory/Stock', [
            'items'   => $items,
            'summary' => $summary,
        ]);
    }

    public function wastage(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $wastages = Wastage::with(['item', 'store', 'creator'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('wastage_date', [$from, $to])
            ->orderByDesc('wastage_date')
            ->get();

        $summary = [
            'total_wastage' => $wastages->count(),
            'total_cost'    => (float) $wastages->sum('cost'),
            'by_type'       => $wastages->groupBy('type')->map->count(),
            'top_items'     => $wastages->groupBy('item_id')
                ->map(fn($group) => [
                    'name'     => $group->first()->item?->name,
                    'quantity' => $group->sum('quantity'),
                    'cost'     => (float) $group->sum('cost'),
                ])
                ->sortByDesc('cost')
                ->take(5)
                ->values(),
        ];

        return Inertia::render('Reports/Inventory/Wastage', [
            'filters'  => compact('from', 'to'),
            'wastages' => $wastages,
            'summary'  => $summary,
        ]);
    }

    
    public function stockMovement(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $movements = DB::table('inventory_batches')
            ->join('items', 'items.id', '=', 'inventory_batches.item_id')
            ->when($branchId, fn($q) => $q->where('inventory_batches.branch_id', $branchId))
            ->whereBetween('inventory_batches.created_at', [$from, $to])
            ->select(
                'items.name as item_name',
                'items.sku',
                'inventory_batches.batch_no',
                'inventory_batches.quantity',
                'inventory_batches.purchase_price',
                DB::raw('inventory_batches.quantity * inventory_batches.purchase_price as total_cost'),
                'inventory_batches.expiry_date',
                'inventory_batches.created_at as purchase_date'
            )
            ->orderByDesc('inventory_batches.created_at')
            ->get();

        $summary = [
            'total_batches'  => $movements->count(),
            'total_quantity' => (float) $movements->sum('quantity'),
            'total_cost'     => (float) $movements->sum('total_cost'),
            'expiring_soon'  => $movements->filter(function ($m) {
                return $m->expiry_date &&
                    Carbon::parse($m->expiry_date)->between(now(), now()->addDays(30));
            })->count(),
        ];

        return Inertia::render('Reports/Inventory/StockMovement', [
            'filters'   => compact('from', 'to'),
            'movements' => $movements,
            'summary'   => $summary,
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
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($items) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['SKU', 'Name', 'Category', 'Current Stock', 'Reorder Level', 'Avg Cost', 'Stock Value']);

            foreach ($items as $item) {
                $stock = $item->current_stock ?? 0;
                fputcsv($file, [
                    $item->sku,
                    $item->name,
                    $item->category,
                    $stock,
                    $item->reorder_level,
                    $item->average_cost,
                    $stock * $item->average_cost,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

 
    public function wastageExport(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $wastages = Wastage::with(['item', 'store'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('wastage_date', [$from, $to])
            ->orderByDesc('wastage_date')
            ->get();

        $filename = 'wastage_report_' . Carbon::now()->format('Ymd_His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($wastages) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Date', 'Item', 'Store', 'Type', 'Quantity', 'Cost', 'Remarks']);

            foreach ($wastages as $w) {
                fputcsv($file, [
                    $w->wastage_date,
                    $w->item?->name,
                    $w->store?->name,
                    $w->type,
                    $w->quantity,
                    $w->cost,
                    $w->remarks ?? '',
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}