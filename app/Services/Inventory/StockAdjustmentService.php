<?php

namespace App\Services\Inventory;

use App\Models\Inventory\InventoryBatch;
use App\Models\Inventory\InventoryTransaction;
use App\Models\Inventory\Item;
use App\Models\Inventory\StockAdjustment;
use App\Models\Inventory\StockAdjustmentItem;
use App\Services\BaseService;
use App\Services\Concerns\CreatesJournalEntry;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StockAdjustmentService extends BaseService
{
    use CreatesJournalEntry;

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
                'adjustment_date' => $data['adjustment_date'] ?? now()->toDateString(),
                'reason'          => $data['reason'],
                'status'          => 'draft',
   
            ]);

            foreach ($data['items'] as $itemData) {
                $item = Item::findOrFail($itemData['item_id']);
                
                $systemQty = (float) ($itemData['system_qty'] ?? 0);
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
            
            $totalShrinkage = 0; 
            $totalOverage = 0; 

            foreach ($adjustment->items as $adjItem) {
                if ($adjItem->difference == 0) continue;

                $batch = InventoryBatch::firstOrCreate(
                    ['item_id' => $adjItem->item_id, 'store_id' => $adjustment->store_id],
                    ['quantity' => 0, 'unit_cost' => $adjItem->item->average_cost ?? 0]
                );

                $batch->quantity = (float) $batch->quantity + (float) $adjItem->difference;
                $batch->save();

                $cost = round(abs($adjItem->difference) * $batch->unit_cost, 2);

                if ($adjItem->difference < 0) {
                    $totalShrinkage += $cost;
                } else {
                    $totalOverage += $cost;
                }

                InventoryTransaction::create([
                    'transaction_no'   => 'TXN-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                    'branch_id'        => $adjustment->store->branch_id,
                    'store_id'         => $adjustment->store_id,
                    'item_id'          => $adjItem->item_id,
                    'type'             => 'adjustment',
                    'quantity'         => abs($adjItem->difference),
                    'unit_cost'        => $batch->unit_cost,
                    'total_cost'       => $cost,
                    'reference_type'   => StockAdjustment::class,
                    'reference_id'     => $adjustment->id,
                    'transaction_date' => now(),
                    'remarks'          => "Stock Adjustment: {$adjustment->reason}",
                    'created_by'       => Auth::id(),
                ]);
            }
            
            $linesConfig = [];
            
            if ($totalShrinkage > 0) {
                $linesConfig[] = [
                    'account_code' => config('accounting.inventory.inventory_shrinkage', '5800'),
                    'debit'        => $totalShrinkage,
                    'credit'       => 0,
                    'description'  => "Inventory Shrinkage - {$adjustment->adjustment_no}",
                ];
                $linesConfig[] = [
                    'account_code' => config('accounting.inventory.inventory_asset', '1400'),
                    'debit'        => 0,
                    'credit'       => $totalShrinkage,
                    'description'  => "Inventory Reduction - {$adjustment->adjustment_no}",
                ];
            }

            if ($totalOverage > 0) {
                $linesConfig[] = [
                    'account_code' => config('accounting.inventory.inventory_asset', '1400'),
                    'debit'        => $totalOverage,
                    'credit'       => 0,
                    'description'  => "Inventory Overage - {$adjustment->adjustment_no}",
                ];
                $linesConfig[] = [
                    'account_code' => config('accounting.inventory.inventory_overage', '4900'),
                    'debit'        => 0,
                    'credit'       => $totalOverage,
                    'description'  => "Inventory Gain - {$adjustment->adjustment_no}",
                ];
            }
            
            if (!empty($linesConfig)) {
                $this->createJournalEntry(
                    reference: $adjustment,
                    linesConfig: $linesConfig,
                    meta: [
                        'branch_id'   => $adjustment->store->branch_id,
                        'entry_date'  => $adjustment->adjustment_date,
                        'description' => "Stock Adjustment Approved: {$adjustment->adjustment_no}",
                    ]
                );
            }
            
            $adjustment->update(['status' => 'approved', 'approved_by' => Auth::id()]);
            return $adjustment->fresh(['items.item', 'store', 'approver']);
        });
    }
}