<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Auth\User;
use App\Models\CRM\Customer;
use App\Models\Order\Order;
use App\Models\Order\OrderItem;
use App\Models\Master\PaymentMethod;
use App\Models\Billing\Invoice;
use App\Models\Billing\InvoiceItem;
use App\Models\Billing\Payment;
use App\Models\Billing\Refund;
use App\Models\Billing\CashDrawerSession;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class BillingSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Billing, Payments ra Cash Drawer Data seeding suru bhayo...");


        $branch = Branch::first();
        $user = User::first();
        
        if (!$branch || !$user) {
            $this->command->error('❌ Branch wa User bulunna! Kripaya pahila Branch/User Seeder run garnuhos.');
            return;
        }

        $cashMethod = PaymentMethod::where('code', 'cash')->first();
        $cardMethod = PaymentMethod::where('code', 'card')->first();
        $fonepayMethod = PaymentMethod::where('code', 'fonepay')->first();

        if (!$cashMethod || !$fonepayMethod) {
            $this->command->error('❌ Payment Methods (Cash, Fonepay) bulunna! Kripaya pahila MasterDataSeeder run garnuhos.');
            return;
        }

        $today = Carbon::today();
        $now = Carbon::now();

    
        $dineInOrder = Order::where('order_type', 'dine_in')->where('status', 'paid')->first();
        
        if ($dineInOrder) {
            $invoiceNo1 = 'INV-' . $today->format('Y') . '-' . str_pad($dineInOrder->id, 4, '0', STR_PAD_LEFT);
            
            $invoice1 = Invoice::updateOrCreate(
                ['invoice_no' => $invoiceNo1],
                [
                    'branch_id' => $branch->id,
                    'order_id' => $dineInOrder->id,
                    'customer_id' => $dineInOrder->customer_id,
                    'invoice_date' => $today,
                    'sub_total' => $dineInOrder->sub_total,
                    'discount_amount' => $dineInOrder->discount_amount,
                    'service_charge' => $dineInOrder->service_charge,
                    'vat_amount' => $dineInOrder->vat_amount,
                    'round_off' => -0.50,
                    'total_amount' => $dineInOrder->total_amount - 0.50,
                    'paid_amount' => $dineInOrder->total_amount - 0.50,
                    'balance' => 0.00,
                    'status' => 'paid',
                    'created_by' => $user->id,
                ]
            );

        
            $orderItems = OrderItem::where('order_id', $dineInOrder->id)->where('is_voided', false)->get();
            foreach ($orderItems as $item) {
                InvoiceItem::updateOrCreate(
                    ['invoice_id' => $invoice1->id, 'description' => $item->menuItem->name ?? 'Item'],
                    [
                        'quantity' => $item->quantity,
                        'unit_price' => $item->unit_price,
                        'discount' => $item->discount,
                        'tax_amount' => ($item->total_price / 1.13) * 0.13, 
                        'total' => $item->total_price,
                    ]
                );
            }

        
            Payment::updateOrCreate(
                ['payment_no' => 'PAY-' . $today->format('Ymd') . '-0001'],
                [
                    'invoice_id' => $invoice1->id,
                    'order_id' => $dineInOrder->id,
                    'branch_id' => $branch->id,
                    'payment_method_id' => $cashMethod->id,
                    'payment_date' => $today,
                    'amount' => $invoice1->paid_amount,
                    'status' => 'success',
                    'received_by' => $user->id,
                ]
            );
        }

    
        $invoiceNo2 = 'INV-' . $today->format('Y') . '-9999'; 
        
        $subTotal2 = 1000.00;
        $vat2 = 130.00;
        $total2 = 1130.00;

        $invoice2 = Invoice::updateOrCreate(
            ['invoice_no' => $invoiceNo2],
            [
                'branch_id' => $branch->id,
                'invoice_date' => $today,
                'sub_total' => $subTotal2,
                'vat_amount' => $vat2,
                'total_amount' => $total2,
                'paid_amount' => $total2,
                'balance' => 0.00,
                'status' => 'paid',
                'created_by' => $user->id,
            ]
        );

        InvoiceItem::updateOrCreate(
            ['invoice_id' => $invoice2->id, 'description' => 'Family Thakali Set'],
            ['quantity' => 2.000, 'unit_price' => 500.00, 'tax_amount' => 115.00, 'total' => 1000.00]
        );

   
        Payment::updateOrCreate(
            ['payment_no' => 'PAY-' . $today->format('Ymd') . '-0002'],
            [
                'invoice_id' => $invoice2->id,
                'branch_id' => $branch->id,
                'payment_method_id' => $cashMethod->id,
                'payment_date' => $today,
                'amount' => 500.00,
                'status' => 'success',
                'received_by' => $user->id,
            ]
        );

     
        Payment::updateOrCreate(
            ['payment_no' => 'PAY-' . $today->format('Ymd') . '-0003'],
            [
                'invoice_id' => $invoice2->id,
                'branch_id' => $branch->id,
                'payment_method_id' => $fonepayMethod->id,
                'payment_date' => $today,
                'amount' => 630.00,
                'reference_no' => 'FP' . rand(10000000, 99999999),
                'gateway' => 'Fonepay',
                'status' => 'success',
                'received_by' => $user->id,
            ]
        );

    
        if (isset($invoice1)) {
            Refund::updateOrCreate(
                ['refund_no' => 'REF-' . $today->format('Ymd') . '-0001'],
                [
                    'invoice_id' => $invoice1->id,
                    'refund_date' => $today,
                    'amount' => 150.00, // e.g., 1 plate momo return
                    'reason' => 'Customer complained about food quality',
                    'status' => 'completed',
                    'approved_by' => $user->id,
                ]
            );
            

            $invoice1->update(['status' => 'refunded']);
        }

      
        CashDrawerSession::updateOrCreate(
            ['branch_id' => $branch->id, 'user_id' => $user->id, 'status' => 'open'], 
            [
                'opened_at' => $today->copy()->setTime(9, 0, 0),
                'opening_balance' => 5000.00, 
                'expected_balance' => 5000.00 + 500.00, 
                'closing_balance' => 5480.00,
                'difference' => -20.00,
                'remarks' => '20 Rs missing, will be deducted from cashier salary.',
            ]
        );

        $this->command->info("✅ Invoices, Split Payments, Refunds ra Cash Drawer Sessions Successfully Seeded!");
    }
}