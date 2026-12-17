<?php

namespace App\Services\Order;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

use App\Models\Order\Order;
use App\Models\Order\OrderItem;
use App\Models\Order\OrderItemModifier;
use App\Models\Menu\MenuItem;
use App\Models\Menu\MenuItemVariant;
use App\Models\Menu\Modifier;
use App\Models\Table\Table;
use App\Models\Master\PaymentMethod;
use App\Models\Delivery\Delivery;
use App\Models\Delivery\DeliveryZone;
use App\Services\Kitchen\KitchenOrderService;
use App\Services\Billing\InvoiceService;
use App\Services\Billing\PaymentService;

class OrderService
{
    public function create(array $data): Order
    {
        return DB::transaction(function () use ($data) {
            $items            = $data['items']             ?? [];
            $paymentMethodCode= $data['payment_method']    ?? null;
            $paymentReference = $data['payment_reference'] ?? null;
            $paidAmount       = (float) ($data['paid_amount'] ?? 0);
            $discountAmount   = (float) ($data['discount_amount'] ?? 0);
            $tableId          = $data['table_id']          ?? null;

            unset(
                $data['items'],
                $data['payment_method'],
                $data['payment_reference'],
                $data['paid_amount'],
                $data['discount_amount'],
                $data['service_charge'],
                $data['vat_amount']
            );

            $data['order_no']        = Order::generateOrderNo($data['branch_id']);
            $data['created_by']      = Auth::id();
            $data['status']          = $data['status'] ?? 'draft';
            $data['payment_status']  = 'unpaid';
            $data['discount_amount'] = $discountAmount;
            $data['paid_amount']     = $paidAmount;

       
            $order = Order::create($data);

        
            foreach ($items as $row) {
                $this->createItem($order, $row);
            }

           
            $order->recalculate();

     
            if (($data['order_type'] ?? '') === 'delivery') {
                $zoneId = $data['delivery_zone_id'] ?? null;
                $zone = $zoneId
                    ? DeliveryZone::find($zoneId)
                    : DeliveryZone::where('branch_id', $order->branch_id)
                        ->where('is_active', true)
                        ->first();

                if ($zone) {
                    $deliveryCharge = (float) $zone->delivery_charge;
                    $order->increment('total_amount', $deliveryCharge);
                    $order->refresh();
                }
            }

     
            if (($data['order_type'] ?? '') === 'scheduled' && !empty($data['scheduled_at'])) {
                $this->createScheduledOrder($order, $data);
            }

        
            if ($paidAmount > 0 && $paidAmount >= $order->total_amount) {
                $invoiceService = app(\App\Services\Billing\InvoiceService::class);
                $paymentService = app(\App\Services\Billing\PaymentService::class);

                $invoice = $invoiceService->createFromOrder($order);

                $paymentMethodId = null;
                if ($paymentMethodCode) {
                    $pm = \App\Models\Master\PaymentMethod::where('code', $paymentMethodCode)->first();
                    if ($pm) {
                        $paymentMethodId = $pm->id;
                    }
                }

                $paymentService->recordPayment($order, $invoice, [
                    'payment_method_id' => $paymentMethodId,
                    'amount'            => $paidAmount,
                    'reference_no'      => $paymentReference,
                    'gateway'           => null,
                    'remarks'           => 'Paid at POS during order creation',
                ]);

                // ⭐⭐⭐ FIX: Order create गर्दा Table status change नगर्ने!
                // Table status 'occupied' Order Confirm हुँदा मात्र हुन्छ
                // if ($tableId) {
                //     Table::where('id', $tableId)->update(['status' => 'occupied']); // ❌ हटाइयो
                // }
            }

 
            if (($data['order_type'] ?? '') === 'delivery') {
                $this->createDeliveryForOrder($order, $data);
            }

            return $order->load(['items.modifiers', 'customer', 'table', 'waiter', 'invoice', 'payments', 'delivery']);
        });
    }

    private function createDeliveryForOrder(Order $order, array $data): void
    {
        $zoneId = $data['delivery_zone_id'] ?? null;
        $zone = $zoneId
            ? DeliveryZone::find($zoneId)
            : DeliveryZone::where('branch_id', $order->branch_id)
                ->where('is_active', true)
                ->first();

        $deliveryCharge = $zone?->delivery_charge ?? 0;
        $estimatedMinutes = $zone?->estimated_minutes ?? 30;

        Delivery::create([
            'order_id'          => $order->id,
            'delivery_zone_id'  => $zone?->id,
            'rider_id'          => null,
            'receiver_name'     => $data['receiver_name'] ?? $order->customer?->name ?? 'Walk-in Customer',
            'receiver_phone'    => $data['receiver_phone'] ?? $order->customer?->phone ?? '',
            'delivery_address'  => $data['delivery_address'] ?? $order->customer?->address ?? 'Address not provided',
            'delivery_charge'   => $deliveryCharge,
            'latitude'          => $data['latitude'] ?? null,
            'longitude'         => $data['longitude'] ?? null,
            'status'            => 'pending',
            'estimated_minutes' => $estimatedMinutes,
            'notes'             => $data['order_notes'] ?? null,
        ]);
    }

    public function update(Order $order, array $data): Order
    {
        return DB::transaction(function () use ($order, $data) {
            unset($data['items']);
            $order->update($data);
            $order->recalculate();
            return $order->fresh(['items.modifiers']);
        });
    }

    public function hold(Order $order): Order
    {
        $order->update(['status' => 'hold']);
        return $order;
    }

    public function resume(Order $order): Order
    {
        $order->update(['status' => 'draft']);
        return $order;
    }


    public function confirm(Order $order): Order
    {
        return DB::transaction(function () use ($order) {
            $order->markConfirmed();

            if ($order->table_id) {
                Table::where('id', $order->table_id)->update(['status' => 'occupied']);
            }

            if ($order->items()->count() > 0) {
                $kitchenService = app(KitchenOrderService::class);
                $kitchenService->createKotFromOrder($order);
            }

            return $order->fresh();
        });
    }


    public function complete(Order $order): Order
    {
        return DB::transaction(function () use ($order) {
            $order->update([
                'status' => 'served',
                'served_at' => now(),
            ]);

    
            if ($order->table_id) {
                Table::where('id', $order->table_id)->update(['status' => 'cleaning']);
            }

            return $order->fresh();
        });
    }




    public function cancel(Order $order, string $reason): Order
    {
        $order->update([
            'status'              => 'cancelled',
            'cancellation_reason' => $reason,
            'cancelled_by'        => Auth::id(),
            'cancelled_at'        => now(),
        ]);


        if ($order->table_id) {
            Table::where('id', $order->table_id)->update(['status' => 'available']);
        }

        if ($order->delivery) {
            $order->delivery->update(['status' => 'cancelled']);
        }

        return $order;
    }

    public function voidItem(OrderItem $item, string $reason): OrderItem
    {
        $item->void($reason, Auth::id());
        $item->order->recalculate();
        return $item;
    }

    private function createItem(Order $order, array $row): OrderItem
    {
        $menuItem = MenuItem::findOrFail($row['menu_item_id']);

        $variant = !empty($row['variant_id'])
            ? MenuItemVariant::find($row['variant_id'])
            : null;

        $unitPrice = (float) ($variant?->price ?? $menuItem->price);
        $quantity  = (float) $row['quantity'];
        $discount  = (float) ($row['discount'] ?? 0);

        $orderItem = OrderItem::create([
            'order_id'     => $order->id,
            'menu_item_id' => $row['menu_item_id'],
            'variant_id'   => $row['variant_id'] ?? null,
            'quantity'     => $quantity,
            'unit_price'   => $unitPrice,
            'discount'     => $discount,
            'notes'        => $row['notes'] ?? null,
            'status'       => 'pending',
            'total_price'  => 0,
            'tax_amount'   => 0,
        ]);

        $modifierTotal = $this->attachModifiers($orderItem, $row['modifiers'] ?? []);

        $itemTotal = (($unitPrice + $modifierTotal) * $quantity) - $discount;
        $orderItem->update(['total_price' => $itemTotal]);

        return $orderItem;
    }

    private function attachModifiers(OrderItem $orderItem, array $modifierIds): float
    {
        if (empty($modifierIds)) {
            return 0.00;
        }

        $modifiers = Modifier::query()->whereIn('id', $modifierIds)->get();
        $total     = 0.00;

        foreach ($modifiers as $modifier) {
            OrderItemModifier::create([
                'order_item_id' => $orderItem->id,
                'modifier_id'   => $modifier->id,
                'price'         => $modifier->price,
            ]);
            $total += (float) $modifier->price;
        }

        return $total;
    }

    private function createScheduledOrder(Order $order, array $data): void
    {
        \App\Models\Online\ScheduledOrder::create([
            'order_id'     => $order->id,
            'scheduled_at' => $data['scheduled_at'],
            'status'       => 'pending',
        ]);
    }
}