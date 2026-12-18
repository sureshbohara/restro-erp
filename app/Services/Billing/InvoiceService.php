<?php

namespace App\Services\Billing;

use App\Models\Billing\Invoice;
use App\Models\Billing\InvoiceItem;
use App\Models\Order\Order;
use App\Services\Concerns\CreatesJournalEntry;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class InvoiceService
{

    use CreatesJournalEntry;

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
            
            $this->createInvoiceJournalEntry($invoice);
            return $invoice->load(['items', 'order', 'customer']);
        });
    }




    private function createInvoiceJournalEntry(Invoice $invoice): void
    {
        if ($invoice->total_amount <= 0) return;

        $linesConfig = [];

        if ($invoice->paid_amount >= $invoice->total_amount) {
            $linesConfig[] = [
                'account_code' => config('accounting.billing.cash', '1100'),
                'debit'        => $invoice->total_amount,
                'credit'       => 0,
                'description'  => "Cash Sale - Invoice: {$invoice->invoice_no}",
            ];
        } else {
            $linesConfig[] = [
                'account_code' => config('accounting.billing.receivable', '1300'),
                'debit'        => $invoice->total_amount,
                'credit'       => 0,
                'description'  => "Credit Sale - Invoice: {$invoice->invoice_no}",
            ];
        }

        if (($invoice->sub_total - $invoice->discount_amount) > 0) {
            $linesConfig[] = [
                'account_code' => config('accounting.billing.sales_revenue', '4100'),
                'debit'        => 0,
                'credit'       => $invoice->sub_total - $invoice->discount_amount,
                'description'  => "Sales Revenue - {$invoice->invoice_no}",
            ];
        }

        if ($invoice->vat_amount > 0) {
            $linesConfig[] = [
                'account_code' => config('accounting.billing.vat_payable', '2200'),
                'debit'        => 0,
                'credit'       => $invoice->vat_amount,
                'description'  => "VAT Payable - {$invoice->invoice_no}",
            ];
        }

        if ($invoice->service_charge > 0) {
            $linesConfig[] = [
                'account_code' => config('accounting.billing.service_charge', '4200'),
                'debit'        => 0,
                'credit'       => $invoice->service_charge,
                'description'  => "Service Charge - {$invoice->invoice_no}",
            ];
        }

        $this->createJournalEntry(
            reference: $invoice,
            linesConfig: $linesConfig,
            meta: [
                'branch_id'   => $invoice->branch_id,
                'entry_date'  => $invoice->invoice_date,
                'description' => "Invoice Issued: {$invoice->invoice_no}",
            ]
        );
    }

    public function issue(Invoice $invoice): Invoice
    {
        $invoice->update(['status' => 'issued']);
        return $invoice->fresh();
    }

    public function cancel(Invoice $invoice, string $reason): Invoice
    {
        return DB::transaction(function () use ($invoice, $reason) {

            $this->reverseJournalEntry($invoice);
            $invoice->update(['status' => 'cancelled']);
            if ($invoice->order) {
                $invoice->order->update(['status' => 'cancelled']);
            }

            return $invoice->fresh();
        });
    }

    public function reprint(Invoice $invoice): Invoice
    {
        $invoice->increment('reprint_count');
        return $invoice->fresh();
    }
}