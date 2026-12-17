<?php

namespace App\Services\Order;

use App\Models\Order\Order;
use App\Models\Order\OrderItem;
use App\Models\Order\OrderTransfer;
use App\Models\Table\Table;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class OrderTransferService
{
    public function processTransfer(array $data): void
    {
        DB::transaction(function () use ($data) {
            $fromOrder = Order::with('items')->findOrFail($data['from_order_id']);
            $toOrder = Order::with('items')->findOrFail($data['to_order_id']);

            $this->guardTransferable($fromOrder);
            $this->guardTransferable($toOrder);

            match ($data['type']) {
                'transfer' => $this->doTransfer($fromOrder, $toOrder, $data),
                'split' => $this->doSplit($fromOrder, $toOrder, $data),
                'merge' => $this->doMerge($fromOrder, $toOrder, $data),
            };

            $this->logTransfer($fromOrder, $toOrder, $data['type'], $data['remarks'] ?? null, $data['item_ids'] ?? []);
        });
    }

    private function doTransfer(Order $from, Order $to, array $data): void
    {
        $fromTableId = $from->table_id;
        $toTableId = $to->table_id;

        $from->update(['table_id' => $toTableId]);
        $to->update(['table_id' => $fromTableId]);

        $this->syncTableStatus($fromTableId, $toTableId);
    }

    private function doSplit(Order $from, Order $to, array $data): void
    {
        $itemIds = $data['item_ids'] ?? [];

        $items = OrderItem::whereIn('id', $itemIds)
            ->where('order_id', $from->id)
            ->get();

        if ($items->isEmpty()) {
            throw new \RuntimeException('No valid items found to split.');
        }

        foreach ($items as $item) {
            $item->update(['order_id' => $to->id]);
        }

        $from->recalculate();
        $to->recalculate();
    }

    private function doMerge(Order $from, Order $to, array $data): void
    {
        foreach ($to->items as $item) {
            $item->update(['order_id' => $from->id]);
        }

        $to->update([
            'status' => 'cancelled',
            'cancellation_reason' => 'Merged into order ' . $from->order_no,
            'cancelled_by' => Auth::id(),
            'cancelled_at' => now(),
        ]);

        $from->recalculate();
    }

    private function guardTransferable(Order $order): void
    {
        if (in_array($order->status, ['paid', 'cancelled'])) {
            abort(422, "Order {$order->order_no} is already {$order->status} and cannot be modified.");
        }
    }

    private function syncTableStatus(?int $fromTableId, ?int $toTableId): void
    {
        if ($fromTableId) {
            Table::where('id', $fromTableId)->update(['status' => 'available']);
        }
        if ($toTableId) {
            Table::where('id', $toTableId)->update(['status' => 'occupied']);
        }
    }

    private function logTransfer(
        Order $from,
        Order $to,
        string $type,
        ?string $remarks,
        array $itemIds = []
    ): void {
        OrderTransfer::create([
            'from_order_id' => $from->id,
            'to_order_id' => $to->id,
            'type' => $type,
            'remarks' => $remarks . ($itemIds ? ' [Items moved: ' . implode(',', $itemIds) . ']' : ''),
            'created_by' => Auth::id(),
        ]);
    }
}