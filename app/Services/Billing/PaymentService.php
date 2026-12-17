<?php

namespace App\Services\Billing;

use App\Models\Billing\Invoice;
use App\Models\Billing\Payment;
use App\Models\Order\Order;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class PaymentService
{
    public function recordPayment(Order $order, Invoice $invoice, array $data): Payment
    {
        return DB::transaction(function () use ($order, $invoice, $data) {
            $paymentNo = 'PAY-' . now()->format('YmdHis') . '-' . $order->id;

            $payment = Payment::create([
                'branch_id'         => $order->branch_id,
                'order_id'          => $order->id,
                'invoice_id'        => $invoice->id,
                'payment_method_id' => $data['payment_method_id'],
                'payment_no'        => $paymentNo,
                'payment_date'      => now(),
                'amount'            => $data['amount'],
                'reference_no'      => $data['reference_no'] ?? null,
                'gateway'           => $data['gateway'] ?? null,
                'status'            => 'success',
                'remarks'           => $data['remarks'] ?? null,
                'received_by'       => Auth::id(),
            ]);

            $this->updateInvoiceAndOrderStatus($invoice, $order, $data['amount']);

            return $payment->load(['paymentMethod', 'invoice', 'order']);
        });
    }

    private function updateInvoiceAndOrderStatus(Invoice $invoice, Order $order, float $paidAmount): void
    {
        $newPaidAmount = $invoice->paid_amount + $paidAmount;
        $newBalance = max(0, $invoice->total_amount - $newPaidAmount);

        $invoiceStatus = $newBalance <= 0 ? 'paid' : 'partially_paid';

        $invoice->update([
            'paid_amount' => $newPaidAmount,
            'balance'     => $newBalance,
            'status'      => $invoiceStatus,
        ]);

        // ⭐ FIXED: Order को status change नगर्ने, केवल payment fields मात्र update गर्ने
        if ($newBalance <= 0) {
            $latestPayment = $invoice->payments()->latest()->first();
            
            $paymentMethodCode = $latestPayment?->paymentMethod?->code ?? 'cash';
            $referenceNo = $latestPayment?->reference_no;

            // Order को status change नगरी केवल payment related fields update गर्ने
            $order->update([
                'payment_status'    => 'paid',
                'paid_amount'       => $order->total_amount,
                'balance'           => 0,
                'payment_method'    => $paymentMethodCode,
                'payment_reference' => $referenceNo,
                'paid_at'           => now(),
            ]);
        }
    }
}