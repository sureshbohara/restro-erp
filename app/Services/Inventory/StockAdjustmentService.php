<?php

namespace App\Services\Inventory;

use App\Models\Inventory\InventoryBatch;
use App\Models\Inventory\InventoryTransaction;
use App\Models\Inventory\Item;
use App\Models\Inventory\StockAdjustment;
use App\Models\Inventory\StockAdjustmentItem;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StockAdjustmentService extends BaseService
{
    protected array $filterable = ['status', 'store_id'];
    protected string $defaultSort = 'adjustment_date';
    protected string $defaultDirection = 'desc';

    protected function model(): string
    {
        return StockAdjustment::class;
    }


    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['store']);

        if (isset($filters['status']) && $filters['status'] !== '') {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['store_id']) && $filters['store_id'] !== '') {
            $query->where('store_id', $filters['store_id']);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function createAdjustment(array $data): StockAdjustment
    {
        return DB::transaction(function () use ($data) {
            $adjustment = StockAdjustment::create([
                'adjustment_no'   => 'ADJ-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6)),
                'store_id'        => $data['store_id'],
                'adjustment_date' => $data['adjustment_date'],
                'reason'          => $data['reason'],
                'status'          => 'draft',
            ]);

            foreach ($data['items'] as $itemData) {
                $item = Item::find($itemData['item_id']);
                $systemQty = $item->getCurrentStock($data['store_id']);
                $physicalQty = (float) $itemData['physical_qty'];
                
                StockAdjustmentItem::create([
                    'stock_adjustment_id' => $adjustment->id,
                    'item_id'             => $item->id,
                    'system_qty'          => $systemQty,
                    'physical_qty'        => $physicalQty,
                    'difference'          => $physicalQty - $systemQty,
                ]);
            }

            return $adjustment->fresh(['items.item', 'store']);
        });
    }

    public function approveAdjustment(StockAdjustment $adjustment): StockAdjustment
    {
        return DB::transaction(function () use ($adjustment) {
            if ($adjustment->status !== 'draft') {
                throw new \RuntimeException('Only draft adjustments can be approved.');
            }

            foreach ($adjustment->items as $adjItem) {
                if ($adjItem->difference == 0) {
                    continue;
                }

                $batch = InventoryBatch::firstOrCreate(
                    [
                        'item_id'  => $adjItem->item_id,
                        'store_id' => $adjustment->store_id,
                    ],
                    [
                        'quantity'  => 0,
                        'unit_cost' => $adjItem->item->average_cost ?? 0,
                    ]
                );

                $batch->quantity = (float) $batch->quantity + (float) $adjItem->difference;
                $batch->save();

                InventoryTransaction::create([
                    'transaction_no'   => 'TXN-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                    'branch_id'        => $adjustment->store->branch_id,
                    'store_id'         => $adjustment->store_id,
                    'item_id'          => $adjItem->item_id,
                    'type'             => 'adjustment',
                    'quantity'         => abs($adjItem->difference),
                    'unit_cost'        => $batch->unit_cost,
                    'total_cost'       => round(abs($adjItem->difference) * $batch->unit_cost, 2),
                    'reference_type'   => StockAdjustment::class,
                    'reference_id'     => $adjustment->id,
                    'transaction_date' => now(),
                    'remarks'          => "Stock Adjustment: {$adjustment->reason}",
                    'created_by'       => Auth::id(),
                ]);
            }

            $adjustment->update([
                'status'      => 'approved',
                'approved_by' => Auth::id(),
            ]);

            return $adjustment->fresh();
        });
    }
}