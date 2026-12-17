<?php

namespace App\Services\Inventory;

use App\Models\Inventory\InventoryBatch;
use App\Models\Inventory\InventoryTransaction;
use App\Models\Inventory\StockTransfer;
use App\Models\Inventory\StockTransferItem;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StockTransferService extends BaseService
{
    protected array $searchable = ['transfer_no'];
    protected array $filterable = ['status', 'from_store_id', 'to_store_id'];
    protected string $defaultSort = 'transfer_date';
    protected string $defaultDirection = 'desc';
    protected string $statusColumn = 'status';

    protected function model(): string
    {
        return StockTransfer::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['fromStore', 'toStore']);

        if (! empty($filters['search'])) {
            $query->where('transfer_no', 'like', "%{$filters['search']}%");
        }

        if (isset($filters['status']) && $filters['status'] !== '') {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['from_store_id']) && $filters['from_store_id'] !== '') {
            $query->where('from_store_id', $filters['from_store_id']);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function createTransfer(array $data): StockTransfer
    {
        return DB::transaction(function () use ($data) {
            $transfer = StockTransfer::create([
                'transfer_no'   => 'TRF-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6)),
                'from_store_id' => $data['from_store_id'],
                'to_store_id'   => $data['to_store_id'],
                'transfer_date' => $data['transfer_date'],
                'status'        => 'draft',
                'created_by'    => Auth::id(),
            ]);

            foreach ($data['items'] ?? [] as $itemData) {
                StockTransferItem::create([
                    'stock_transfer_id' => $transfer->id,
                    'item_id'           => $itemData['item_id'],
                    'sent_quantity'     => $itemData['quantity'],
                    'received_quantity' => 0,
                ]);
            }

            return $transfer->fresh(['items.item', 'fromStore', 'toStore']);
        });
    }

    public function updateTransfer(StockTransfer $transfer, array $data): StockTransfer
    {
        return DB::transaction(function () use ($transfer, $data) {
            if ($transfer->status !== 'draft') {
                throw new \RuntimeException('Only draft transfers can be updated.');
            }

            $transfer->update([
                'from_store_id' => $data['from_store_id'],
                'to_store_id'   => $data['to_store_id'],
                'transfer_date' => $data['transfer_date'],
            ]);

            $transfer->items()->delete();

            foreach ($data['items'] ?? [] as $itemData) {
                StockTransferItem::create([
                    'stock_transfer_id' => $transfer->id,
                    'item_id'           => $itemData['item_id'],
                    'sent_quantity'     => $itemData['quantity'],
                    'received_quantity' => 0,
                ]);
            }

            return $transfer->fresh(['items.item', 'fromStore', 'toStore']);
        });
    }

        public function sendTransfer(StockTransfer $transfer): StockTransfer
    {
        return DB::transaction(function () use ($transfer) {
            if ($transfer->status !== 'draft') {
                throw new \RuntimeException('Only draft transfers can be sent.');
            }

            foreach ($transfer->items as $transferItem) {
                $qtyToDeduct = (float) $transferItem->sent_quantity;
                $batches = InventoryBatch::where('item_id', $transferItem->item_id)
                    ->where('store_id', $transfer->from_store_id)
                    ->where('quantity', '>', 0)
                    ->orderBy('expiry_date', 'asc')
                    ->get();

                $totalAvailable = $batches->sum('quantity');

                if ($totalAvailable < $qtyToDeduct) {
                    throw new \RuntimeException(
                        "Insufficient stock for {$transferItem->item->name} in source store. " .
                        "Available: {$totalAvailable}, Requested: {$qtyToDeduct}"
                    );
                }

                foreach ($batches as $batch) {
                    if ($qtyToDeduct <= 0) {
                        break;
                    }

                    if ($batch->quantity >= $qtyToDeduct) {
                        $batch->quantity = (float) $batch->quantity - $qtyToDeduct;
                        $qtyToDeduct = 0;
                    } else {
                        $qtyToDeduct -= (float) $batch->quantity;
                        $batch->quantity = 0;
                    }
                    
                    $batch->save();
                }

                $unitCost = $batches->first()?->unit_cost ?? 0;

                InventoryTransaction::create([
                    'transaction_no'   => 'TXN-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                    'branch_id'        => $transfer->fromStore->branch_id,
                    'store_id'         => $transfer->from_store_id,
                    'item_id'          => $transferItem->item_id,
                    'type'             => 'transfer_out',
                    'quantity'         => (float) $transferItem->sent_quantity,
                    'unit_cost'        => (float) $unitCost,
                    'total_cost'       => round((float) $transferItem->sent_quantity * (float) $unitCost, 2),
                    'reference_type'   => StockTransfer::class,
                    'reference_id'     => $transfer->id,
                    'transaction_date' => now(),
                    'remarks'          => "Transfer out: {$transfer->transfer_no}",
                    'created_by'       => Auth::id(),
                ]);
            }

            $transfer->update(['status' => 'in_transit']);

            return $transfer->fresh(['items.item', 'fromStore', 'toStore']);
        });
    }

    public function receiveTransfer(StockTransfer $transfer, array $receivedItems): StockTransfer
    {
        return DB::transaction(function () use ($transfer, $receivedItems) {
            if ($transfer->status !== 'in_transit') {
                throw new \RuntimeException('Only in-transit transfers can be received.');
            }

            foreach ($receivedItems as $receivedItem) {
                $transferItem = $transfer->items()
                    ->where('item_id', $receivedItem['item_id'])
                    ->firstOrFail();

                $receivedQty = (float) ($receivedItem['quantity'] ?? $transferItem->sent_quantity);
                $transferItem->update(['received_quantity' => $receivedQty]);

                $batch = InventoryBatch::firstOrCreate(
                    [
                        'item_id'  => $transferItem->item_id,
                        'store_id' => $transfer->to_store_id,
                    ],
                    [
                        'batch_no'  => $transfer->transfer_no . '-' . $transferItem->item_id,
                        'quantity'  => 0,
                        'unit_cost' => $transferItem->item->average_cost ?? 0,
                    ]
                );

                $batch->quantity = (float) $batch->quantity + $receivedQty;
                $batch->save();

                InventoryTransaction::create([
                    'transaction_no'   => 'TXN-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                    'branch_id'        => $batch->store->branch_id,
                    'store_id'         => $batch->store_id,
                    'item_id'          => $batch->item_id,
                    'type'             => 'transfer_in',
                    'quantity'         => $receivedQty,
                    'unit_cost'        => (float) $batch->unit_cost,
                    'total_cost'       => round($receivedQty * (float) $batch->unit_cost, 2),
                    'reference_type'   => StockTransfer::class,
                    'reference_id'     => $transfer->id,
                    'transaction_date' => now(),
                    'remarks'          => "Transfer in: {$transfer->transfer_no}",
                    'created_by'       => Auth::id(),
                ]);
            }

            $transfer->update(['status' => 'received']);

            return $transfer->fresh(['items.item', 'fromStore', 'toStore']);
        });
    }
}