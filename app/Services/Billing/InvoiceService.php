<?php

namespace App\Services\Billing;

use App\Models\Billing\Invoice;
use App\Models\Billing\InvoiceItem;
use App\Models\Order\Order;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class InvoiceService
{
    public function createFromOrder(Order $order): Invoice
    {
        return DB::transaction(function () use ($order) {
            $invoiceNo = 'INV-' . now()->format('Ymd') . '-' . str_pad($order->id, 5, '0', STR_PAD_LEFT);
            $roundOff = round($order->total_amount) - $order->total_amount;

            $invoice = Invoice::create([
                'branch_id'       => $order->branch_id,
                'order_id'        => $order->id,
                'customer_id'     => $order->customer_id,
                'invoice_no'      => $invoiceNo,
                'invoice_date'    => now(),
                'sub_total'       => $order->sub_total,
                'discount_amount' => $order->discount_amount,
                'service_charge'  => $order->service_charge,
                'vat_amount'      => $order->vat_amount,
                'round_off'       => $roundOff,
                'total_amount'    => $order->total_amount,
                'paid_amount'     => $order->paid_amount,
                'balance'         => $order->balance,
                'status'          => $order->isPaid() ? 'paid' : 'issued',
                'created_by'      => Auth::id(),
            ]);

            foreach ($order->items as $item) {
                if ($item->is_voided) {
                    continue;
                }

                $description = $item->menuItem->name;
                
                if ($item->variant) {
                    $description .= ' (' . $item->variant->name . ')';
                }

                InvoiceItem::create([
                    'invoice_id'   => $invoice->id,
                    'description'  => $description,
                    'quantity'     => $item->quantity,
                    'unit_price'   => $item->unit_price,
                    'discount'     => $item->discount,
                    'tax_amount'   => $item->tax_amount,
                    'total'        => $item->total_price,
                ]);
            }

            return $invoice->load(['items', 'order', 'customer']);
        });
    }

    public function issue(Invoice $invoice): Invoice
    {
        $invoice->update([
            'status' => 'issued',
        ]);

        return $invoice->fresh();
    }

    public function cancel(Invoice $invoice, string $reason): Invoice
    {
        return DB::transaction(function () use ($invoice, $reason) {
            $invoice->update([
                'status' => 'cancelled',
            ]);

            if ($invoice->order) {
                $invoice->order->update([
                    'status' => 'cancelled',
                ]);
            }

            return $invoice->fresh();
        });
    }

    public function reprint(Invoice $invoice): Invoice
    {
        $invoice->incrementReprint();
        return $invoice->fresh();
    }
}