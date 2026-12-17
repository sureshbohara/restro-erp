<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Auth\User;
use App\Models\CRM\Customer;
use App\Models\Table\Table;
use App\Models\Staff\Staff;
use App\Models\Menu\MenuItem;
use App\Models\Menu\MenuItemVariant;
use App\Models\Menu\Modifier;
use App\Models\Order\Order;
use App\Models\Order\OrderItem;
use App\Models\Order\OrderItemModifier;
use App\Models\Order\OrderTransfer;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Order ra Billing Data seeding suru bhayo...");

      
        $branch = Branch::first();
        $user = User::first();
        $customer = Customer::first();
        $table1 = Table::where('is_virtual', false)->first(); 
        $waiter = Staff::where('designation', 'waiter')->first();

        if (!$branch || !$user || !$table1 || !$waiter) {
            $this->command->error('❌ Branch, User, Table, wa Waiter bulunna! Kripaya pahila respective Seeders run garnuhos.');
            return;
        }

        $today = Carbon::today();
        $now = Carbon::now();

  
        $momoItem = MenuItem::where('sku', 'MOMO-BUFF-01')->first();
        $colaItem = MenuItem::where('sku', 'BEV-COLA-01')->first();
        $thakaliItem = MenuItem::where('sku', 'MAIN-THAK-01')->first();

        $hotModifier = Modifier::where('name', 'like', '%Hot%')->first();
        $largeVariant = MenuItemVariant::where('name', 'like', '%Large%')->first();

        if (!$momoItem || !$colaItem) {
            $this->command->warn('⚠️ Menu Items (Momo, Cola) bulunna. Kripaya pahila MenuSeeder run garnuhos.');
            return;
        }

      
        $orderNo1 = 'ORD-' . $today->format('Ymd') . '-0001';
        $subTotal1 = 500.00; // (2 * 150) + (2 * 100)
        $serviceCharge1 = $subTotal1 * 0.10; // 50.00
        $amountAfterSc = $subTotal1 + $serviceCharge1; // 550.00
        $vatAmount1 = $amountAfterSc * 0.13; // 71.50
        $totalAmount1 = $amountAfterSc + $vatAmount1; // 621.50

        $order1 = Order::create([
            'order_no' => $orderNo1,
            'branch_id' => $branch->id,
            'customer_id' => $customer?->id,
            'table_id' => $table1->id,
            'waiter_id' => $waiter->id,
            'order_type' => 'dine_in',
            'status' => 'paid',
            'guest_count' => 4,
            'sub_total' => $subTotal1,
            'service_charge' => $serviceCharge1,
            'vat_amount' => $vatAmount1,
            'total_amount' => $totalAmount1,
            'paid_amount' => $totalAmount1,
            'balance' => 0.00,
            'confirmed_at' => $now->copy()->subMinutes(30),
            'served_at' => $now->copy()->subMinutes(15),
            'billed_at' => $now->copy()->subMinutes(5),
            'paid_at' => $now,
            'created_by' => $user->id,
        ]);

       
        $item1 = OrderItem::create([
            'order_id' => $order1->id,
            'menu_item_id' => $momoItem->id,
            'quantity' => 2.000,
            'unit_price' => 150.00,
            'total_price' => 300.00,
            'notes' => 'Extra jhol please',
        ]);

        if ($hotModifier) {
            OrderItemModifier::create([
                'order_item_id' => $item1->id,
                'modifier_id' => $hotModifier->id,
                'price' => 0.00,
            ]);
        }

   
        OrderItem::create([
            'order_id' => $order1->id,
            'menu_item_id' => $colaItem->id,
            'variant_id' => $largeVariant?->id,
            'quantity' => 2.000,
            'unit_price' => 100.00,
            'total_price' => 200.00,
        ]);

     
        $orderNo2 = 'ORD-' . $today->format('Ymd') . '-0002';
        
   
        $subTotal2 = 350.00;
        $vatAmount2 = $subTotal2 * 0.13; // 45.50
        $totalAmount2 = $subTotal2 + $vatAmount2; // 395.50

        $order2 = Order::create([
            'order_no' => $orderNo2,
            'branch_id' => $branch->id,
            'order_type' => 'takeaway',
            'status' => 'paid',
            'guest_count' => 1,
            'sub_total' => $subTotal2,
            'vat_amount' => $vatAmount2,
            'total_amount' => $totalAmount2,
            'paid_amount' => 400.00, // Customer paid 400
            'balance' => 4.50,       // Change returned
            'confirmed_at' => $now->copy()->subHours(2),
            'billed_at' => $now->copy()->subHours(2)->addMinutes(15),
            'paid_at' => $now->copy()->subHours(2)->addMinutes(15),
            'created_by' => $user->id,
        ]);

   
        OrderItem::create([
            'order_id' => $order2->id,
            'menu_item_id' => $thakaliItem->id,
            'quantity' => 1.000,
            'unit_price' => 350.00,
            'total_price' => 350.00,
        ]);

      
        OrderItem::create([
            'order_id' => $order2->id,
            'menu_item_id' => $colaItem->id,
            'quantity' => 1.000,
            'unit_price' => 60.00,
            'total_price' => 60.00,
            'is_voided' => true,
            'void_reason' => 'Customer changed mind, wanted water instead',
            'voided_by' => $user->id,
        ]);

    
        $table2 = Table::where('id', '!=', $table1->id)->first(); 
        
        if ($table2 && isset($order2)) {
            OrderTransfer::create([
                'from_order_id' => $order1->id, 
                'to_order_id'   => $order2->id, 
                'type' => 'transfer',
                'remarks' => 'Customer moved from Table T-01 to Table T-02 and merged bill',
                'created_by' => $user->id,
            ]);
        }

        $this->command->info("✅ Orders, Order Items, Modifiers, ra Transfers Successfully Seeded!");
    }
}