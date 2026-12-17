<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Auth\User;
use App\Models\Inventory\Item;
use App\Models\Inventory\Store;
use App\Models\Purchase\Supplier;
use App\Models\Purchase\PurchaseOrder;
use App\Models\Purchase\PurchaseOrderItem;
use App\Models\Purchase\GoodsReceiveNote;
use App\Models\Purchase\GrnItem;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class PurchaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Purchase ra GRN Data seeding suru bhayo...");

        // Dependencies Check
        $branch = Branch::first();
        $user = User::first();
        $mainStore = Store::where('type', 'main')->first();

        if (!$branch || !$user || !$mainStore) {
            $this->command->error('❌ Branch, User, wa Main Store bulunna! Kripaya pahila Branch/User/Inventory Seeder run garnuhos.');
            return;
        }

        $today = Carbon::today();
        $poNumber = 'PO-' . $today->format('Ymd') . '-001';
        $grnNumber = 'GRN-' . $today->format('Ymd') . '-001';

        // Suppliers Create/Update
        $meatSupplier = Supplier::updateOrCreate(
            ['pan_vat_no' => '301112223'],
            [
                'code' => 'SUP-MEAT-01',
                'name' => 'Kathmandu Fresh Meat Suppliers',
                'contact_person' => 'Ramesh Shrestha',
                'phone' => '9851000001',
                'email' => 'ramesh@freshmeat.com.np',
                'address' => 'Kalimati, Kathmandu',
                'bank_name' => 'Nabil Bank',
                'bank_account' => '0123456789012',
                'status' => true,
            ]
        );

        $bevSupplier = Supplier::updateOrCreate(
            ['pan_vat_no' => '309998887'],
            [
                'code' => 'SUP-BEV-01',
                'name' => 'Nepal Beverage Distributors Pvt. Ltd.',
                'contact_person' => 'Suresh Karki',
                'phone' => '9851000002',
                'email' => 'suresh@bevdist.com.np',
                'address' => 'Teku, Kathmandu',
                'bank_name' => 'NICA Bank',
                'bank_account' => '9876543210987',
                'status' => true,
            ]
        );

        // Inventory Items Fetch garne (InventorySeeder bata aayeko)
        $buffItem = Item::where('sku', 'RAW-BUFF-01')->first();
        $colaItem = Item::where('sku', 'BEV-COLA-01')->first();

        if (!$buffItem || !$colaItem) {
            $this->command->warn('⚠️ Inventory Items (Buff, Cola) bulunna. Kripaya pahila InventorySeeder run garnuhos.');
            return;
        }

        //  Purchase Order (PO) Create garne
        // Calculation: Buff (10kg * 500 = 5000) + Cola (24pcs * 35 = 840) = Subtotal 5840
        $subTotal = 5840.00;
        $vatAmount = $subTotal * 0.13; // 13% VAT = 759.20
        $totalAmount = $subTotal + $vatAmount; // 6599.20

        $purchaseOrder = PurchaseOrder::updateOrCreate(
            ['po_number' => $poNumber],
            [
                'branch_id' => $branch->id,
                'supplier_id' => $meatSupplier->id,
                'order_date' => $today->copy()->subDays(2),
                'expected_delivery_date' => $today->copy()->subDays(1),
                'sub_total' => $subTotal,
                'vat_amount' => $vatAmount,
                'discount' => 0.00,
                'total_amount' => $totalAmount,
                'status' => 'approved',
                'approved_by' => $user->id,
            ]
        );

        // Purchase Order Items Create garne
        $poItemBuff = PurchaseOrderItem::updateOrCreate(
            ['purchase_order_id' => $purchaseOrder->id, 'item_id' => $buffItem->id],
            [
                'quantity' => 10.000,
                'received_quantity' => 0.000, 
                'unit_price' => 500.00,
                'total_price' => 5000.00,
            ]
        );

        $poItemCola = PurchaseOrderItem::updateOrCreate(
            ['purchase_order_id' => $purchaseOrder->id, 'item_id' => $colaItem->id],
            [
                'quantity' => 24.000,
                'received_quantity' => 0.000,
                'unit_price' => 35.00,
                'total_price' => 840.00,
            ]
        );

        //  Goods Receive Note (GRN) Create garne
        $grn = GoodsReceiveNote::updateOrCreate(
            ['grn_number' => $grnNumber],
            [
                'purchase_order_id' => $purchaseOrder->id,
                'store_id' => $mainStore->id,
                'receive_date' => $today,
                'challan_number' => 'CH-998877',
                'remarks' => '0.5kg Buff meat rejected due to quality issues.',
                'status' => 'approved',
                'received_by' => $user->id,
            ]
        );

        // GRN Items Create garne ra PO Item ko 'received_quantity' update garne
        $grnItemBuff = GrnItem::updateOrCreate(
            ['grn_id' => $grn->id, 'po_item_id' => $poItemBuff->id],
            [
                'received_quantity' => 10.000,
                'accepted_quantity' => 9.500,  
                'rejected_quantity' => 0.500, 
                'remarks' => 'Slight odor, rejected by kitchen manager',
            ]
        );
        // PO  received quantity update (Business Logic)
        $poItemBuff->update(['received_quantity' => 9.500]);


        $grnItemCola = GrnItem::updateOrCreate(
            ['grn_id' => $grn->id, 'po_item_id' => $poItemCola->id],
            [
                'received_quantity' => 24.000,
                'accepted_quantity' => 24.000,
                'rejected_quantity' => 0.000,
                'remarks' => 'All bottles in good condition',
            ]
        );
        $poItemCola->update(['received_quantity' => 24.000]);
        $purchaseOrder->update(['status' => 'received']);

        $this->command->info("✅ Suppliers, Purchase Orders, ra GRN (with rejection logic) Successfully Seeded!");
    }
}