<?php

namespace App\Services\Purchase;

use App\Models\Inventory\InventoryBatch;
use App\Models\Inventory\InventoryTransaction;
use App\Models\Inventory\Item;
use App\Models\Purchase\PurchaseOrder;
use App\Models\Purchase\PurchaseOrderItem;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PurchaseOrderService extends BaseService
{
    protected array $searchable = ['po_number'];

    protected array $filterable = ['branch_id', 'supplier_id', 'status'];

    protected string $defaultSort = 'order_date';

    protected string $defaultDirection = 'desc';

    protected string $statusColumn = 'status';

    protected function model(): string
    {
        return PurchaseOrder::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

        if (!empty($filters['search'])) {
            $search = $filters['search'];

            $query->where(function (Builder $q) use ($search) {
                $q->where('po_number', 'like', "%{$search}%");
            });
        }

        if (isset($filters['branch_id']) && $filters['branch_id'] !== '') {
            $query->where('branch_id', $filters['branch_id']);
        }

        if (isset($filters['supplier_id']) && $filters['supplier_id'] !== '') {
            $query->where('supplier_id', $filters['supplier_id']);
        }

        if (isset($filters['status']) && $filters['status'] !== '') {
            $query->where('status', $filters['status']);
        }

        return $query->with(['supplier', 'branch'])
                     ->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function createOrder(array $data): PurchaseOrder
    {
        return DB::transaction(function () use ($data) {
            $order = PurchaseOrder::create([
                'po_number'              => $data['po_number'] ?? $this->generatePoNumber(),
                'branch_id'              => $data['branch_id'] ?? Auth::user()->staff?->branch_id ?? 1,
                'supplier_id'            => $data['supplier_id'],
                'order_date'             => $data['order_date'],
                'expected_delivery_date' => $data['expected_delivery_date'] ?? null,
                'sub_total'              => $data['sub_total'] ?? 0,
                'vat_amount'             => $data['vat_amount'] ?? 0,
                'discount'               => $data['discount'] ?? 0,
                'total_amount'           => $data['total_amount'] ?? 0,
                'status'                 => 'draft',
            ]);

            foreach ($data['items'] ?? [] as $itemData) {
                PurchaseOrderItem::create([
                    'purchase_order_id' => $order->id,
                    'item_id'           => $itemData['item_id'],
                    'quantity'          => $itemData['quantity'],
                    'received_quantity' => 0,
                    'unit_price'        => $itemData['unit_price'],
                    'total_price'       => $itemData['total_price'] ?? 0,
                ]);
            }

            return $order->fresh(['items.item', 'supplier', 'branch']);
        });
    }


    public function updateOrder(PurchaseOrder $order, array $data): PurchaseOrder
    {
        return DB::transaction(function () use ($order, $data) {
            $order->update([
                'po_number'              => $data['po_number'] ?? $order->po_number,
                'supplier_id'            => $data['supplier_id'],
                'order_date'             => $data['order_date'],
                'expected_delivery_date' => $data['expected_delivery_date'] ?? null,
                'sub_total'              => $data['sub_total'] ?? 0,
                'vat_amount'             => $data['vat_amount'] ?? 0,
                'discount'               => $data['discount'] ?? 0,
                'total_amount'           => $data['total_amount'] ?? 0,
            ]);


            $order->items()->delete();

            foreach ($data['items'] ?? [] as $itemData) {
                PurchaseOrderItem::create([
                    'purchase_order_id' => $order->id,
                    'item_id'           => $itemData['item_id'],
                    'quantity'          => $itemData['quantity'],
                    'received_quantity' => 0,
                    'unit_price'        => $itemData['unit_price'],
                    'total_price'       => $itemData['total_price'] ?? 0,
                ]);
            }

            return $order->fresh(['items.item', 'supplier', 'branch']);
        });
    }

    public function approveOrder(PurchaseOrder $order): PurchaseOrder
    {
        if ($order->status !== 'draft') {
            throw new \RuntimeException('Only draft orders can be approved.');
        }

        $order->update([
            'status'      => 'approved',
            'approved_by' => Auth::id(),
        ]);

        return $order->fresh();
    }

    public function cancelOrder(PurchaseOrder $order): PurchaseOrder
    {
        if (in_array($order->status, ['received', 'cancelled'])) {
            throw new \RuntimeException('This order cannot be cancelled.');
        }

        $order->update(['status' => 'cancelled']);

        return $order->fresh();
    }

    public function receiveOrder(PurchaseOrder $order, int $storeId, array $receivedItems): void
    {
        DB::transaction(function () use ($order, $storeId, $receivedItems) {
            foreach ($receivedItems as $receivedItem) {
                $poItem = PurchaseOrderItem::where('purchase_order_id', $order->id)
                    ->where('item_id', $receivedItem['item_id'])
                    ->firstOrFail();

                $receivedQty = (float) $receivedItem['quantity'];

                $poItem->update([
                    'received_quantity' => (float) $poItem->received_quantity + $receivedQty,
                ]);

                $batch = InventoryBatch::create([
                    'item_id'     => $poItem->item_id,
                    'store_id'    => $storeId,
                    'batch_no'    => 'PO-' . $order->po_number . '-' . $poItem->id,
                    'expiry_date' => $receivedItem['expiry_date'] ?? null,
                    'quantity'    => $receivedQty,
                    'unit_cost'   => (float) $poItem->unit_price,
                ]);

                InventoryTransaction::create([
                    'transaction_no'   => 'TXN-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                    'branch_id'        => $order->branch_id,
                    'store_id'         => $storeId,
                    'item_id'          => $poItem->item_id,
                    'type'             => 'in',
                    'quantity'         => $receivedQty,
                    'unit_cost'        => (float) $poItem->unit_price,
                    'total_cost'       => round($receivedQty * (float) $poItem->unit_price, 2),
                    'reference_type'   => PurchaseOrder::class,
                    'reference_id'     => $order->id,
                    'transaction_date' => now(),
                    'remarks'          => "Received from PO: {$order->po_number}",
                    'created_by'       => Auth::id(),
                ]);

                $item = Item::find($poItem->item_id);

                if ($item) {
                    $item->update([
                        'last_purchase_price' => (float) $poItem->unit_price,
                    ]);
                }
            }

            $allReceived = $order->items()
                ->whereRaw('received_quantity >= quantity')
                ->count() === $order->items()->count();

            $newStatus = $allReceived ? 'received' : 'partial';

            $order->update(['status' => $newStatus]);
        });
    }

    private function generatePoNumber(): string
    {
        return 'PO-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6));
    }
}