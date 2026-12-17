<?php

namespace App\Services\Billing;

use App\Models\Billing\Refund;
use App\Models\Billing\Invoice;
use App\Models\Billing\Payment;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class RefundService
{
   
    public function create(array $data): Refund
    {
        return DB::transaction(function () use ($data) {
            $invoice = Invoice::findOrFail($data['invoice_id']);


            $totalRefunded = $invoice->refunds()
                ->where('status', '!=', 'rejected')
                ->sum('amount');

            $availableForRefund = $invoice->paid_amount - $totalRefunded;

            if ($data['amount'] > $availableForRefund) {
                throw new \RuntimeException(
                    'Refund amount exceeds available refundable amount.'
                );
            }

            $refundNo = 'REF-' . now()->format('Ymd') . '-' . str_pad($invoice->id, 5, '0', STR_PAD_LEFT);

            $refund = Refund::create([
                'invoice_id'    => $invoice->id,
                'payment_id'    => $data['payment_id'] ?? null,
                'refund_no'     => $refundNo,
                'refund_date'   => $data['refund_date'] ?? now(),
                'amount'        => $data['amount'],
                'reason'        => $data['reason'],
                'status'        => 'pending',
                'approved_by'   => null,
            ]);

            return $refund->load(['invoice', 'payment']);
        });
    }

   
    public function approve(Refund $refund): Refund
    {
        return DB::transaction(function () use ($refund) {
            if ($refund->status !== 'pending') {
                throw new \RuntimeException(
                    'Only pending refunds can be approved.'
                );
            }

  
            $refund->update([
                'status'      => 'completed',
                'approved_by' => Auth::id(),
            ]);


            $invoice = $refund->invoice;

            $newPaidAmount = max(0, $invoice->paid_amount - $refund->amount);
            $newBalance = $invoice->total_amount - $newPaidAmount;

            $invoice->update([
                'paid_amount' => $newPaidAmount,
                'balance'     => $newBalance,
                'status'      => $newBalance > 0 ? 'partially_paid' : 'paid',
            ]);

 
            if ($refund->payment_id) {
                Payment::where('id', $refund->payment_id)
                    ->update(['status' => 'refunded']);
            }

            return $refund->fresh(['invoice', 'payment']);
        });
    }

   
    public function reject(Refund $refund): Refund
    {
        $refund->update([
            'status'      => 'rejected',
            'approved_by' => Auth::id(),
        ]);

        return $refund->fresh();
    }

  
    public function cancel(Refund $refund): Refund
    {
        if ($refund->status !== 'pending') {
            throw new \RuntimeException(
                'Only pending refunds can be cancelled.'
            );
        }

        $refund->update(['status' => 'cancelled']);

        return $refund->fresh();
    }
}