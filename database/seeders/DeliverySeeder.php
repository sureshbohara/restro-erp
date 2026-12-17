<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Staff\Staff;
use App\Models\Order\Order;
use App\Models\Order\OrderItem;
use App\Models\Menu\MenuItem;
use App\Models\Delivery\DeliveryZone;
use App\Models\Delivery\Rider;
use App\Models\Delivery\Delivery;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class DeliverySeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Delivery Zones, Riders ra Delivery Orders seeding suru bhayo...");

        // Dependencies Check
        $branch = Branch::first();
        if (!$branch) {
            $this->command->error('❌ Branch bulunna! Kripaya pahila BranchSeeder run garnuhos.');
            return;
        }

        // Delivery Zones Create/Update
        $zones = [
            [
                'name' => 'Core Area (Within 3km)',
                'delivery_charge' => 50.00,
                'min_order_amount' => 300.00,
                'estimated_minutes' => 30,
            ],
            [
                'name' => 'Nearby Areas (3km - 5km)',
                'delivery_charge' => 80.00,
                'min_order_amount' => 500.00,
                'estimated_minutes' => 45,
            ],
            [
                'name' => 'Outside Valley (Special)',
                'delivery_charge' => 150.00,
                'min_order_amount' => 1000.00,
                'estimated_minutes' => 90,
            ],
        ];

        $createdZones = [];
        foreach ($zones as $zoneData) {
            $zone = DeliveryZone::updateOrCreate(
                ['branch_id' => $branch->id, 'name' => $zoneData['name']],
                array_merge($zoneData, ['is_active' => true])
            );
            $createdZones[$zoneData['name']] = $zone;
        }

        $riderStaff = Staff::where('designation', 'rider')->first();
        
        $riders = [
            [
                'name' => 'Rajan Tamang',
                'phone' => '9800000010',
                'vehicle_no' => 'Ba 12 Pa 3456',
                'status' => 'available',
            ],
            [
                'name' => 'Bikash Gurung',
                'phone' => '9800000011',
                'vehicle_no' => 'Ba 15 Pa 7890',
                'status' => 'busy',
            ],
        ];

        $createdRiders = [];
        foreach ($riders as $riderData) {
            $rider = Rider::updateOrCreate(
                ['branch_id' => $branch->id, 'phone' => $riderData['phone']],
                [
                    'staff_id' => $riderStaff?->id, 
                    'name' => $riderData['name'],
                    'vehicle_no' => $riderData['vehicle_no'],
                    'status' => $riderData['status'],
                ]
            );
            $createdRiders[$riderData['name']] = $rider;
        }

        $deliveryOrder = Order::where('order_type', 'delivery')->first();
        
        if (!$deliveryOrder) {
            $this->command->info("⚠️ Delivery type ko Order bulunna, Demo ko lagi euta create gardai chu...");
            
            $momoItem = MenuItem::where('sku', 'MOMO-BUFF-01')->first();
            $subTotal = 300.00; // 2 plates
            $vatAmount = $subTotal * 0.13;
            $totalAmount = $subTotal + $vatAmount;

            $deliveryOrder = Order::create([
                'order_no' => 'ORD-' . Carbon::today()->format('Ymd') . '-DEL-001',
                'branch_id' => $branch->id,
                'order_type' => 'delivery',
                'status' => 'confirmed',
                'guest_count' => 1,
                'sub_total' => $subTotal,
                'vat_amount' => $vatAmount,
                'total_amount' => $totalAmount,
                'paid_amount' => 0.00, 
                'balance' => $totalAmount,
                'confirmed_at' => Carbon::now()->subMinutes(20),
                'created_by' => 1,
            ]);

            if ($momoItem) {
                OrderItem::create([
                    'order_id' => $deliveryOrder->id,
                    'menu_item_id' => $momoItem->id,
                    'quantity' => 2.000,
                    'unit_price' => 150.00,
                    'total_price' => 300.00,
                ]);
            }
        }


        $zone1 = $createdZones['Core Area (Within 3km)'];
        $rider1 = $createdRiders['Rajan Tamang'];


        Delivery::updateOrCreate(
            ['order_id' => $deliveryOrder->id],
            [
                'delivery_zone_id' => $zone1->id,
                'rider_id' => $rider1->id,
                'receiver_name' => 'Amit Shrestha',
                'receiver_phone' => '9841112233',
                'delivery_address' => 'House No. 45, Street 2, Baneshwor, Kathmandu',
                'delivery_charge' => $zone1->delivery_charge,
                'latitude' => 27.6914, 
                'longitude' => 85.3460,
                'status' => 'on_way',
                'estimated_minutes' => $zone1->estimated_minutes,
                'dispatched_at' => Carbon::now()->subMinutes(15),
                'notes' => 'Please call before reaching. Gate code: 1234',
            ]
        );

   
        $pastOrder = Order::where('order_type', 'delivery')->where('status', 'paid')->first();
        if ($pastOrder && $pastOrder->id !== $deliveryOrder->id) {
            $rider2 = $createdRiders['Bikash Gurung'];
            Delivery::updateOrCreate(
                ['order_id' => $pastOrder->id],
                [
                    'delivery_zone_id' => $createdZones['Nearby Areas (3km - 5km)']->id,
                    'rider_id' => $rider2->id,
                    'receiver_name' => 'Sneha Rai',
                    'receiver_phone' => '9851223344',
                    'delivery_address' => 'Pulchowk Engineering Campus najaik, Lalitpur',
                    'delivery_charge' => 80.00,
                    'latitude' => 27.6785,
                    'longitude' => 85.3156,
                    'status' => 'delivered',
                    'estimated_minutes' => 45,
                    'dispatched_at' => Carbon::yesterday()->addHours(18),
                    'delivered_at' => Carbon::yesterday()->addHours(19),
                    'notes' => 'Left at the reception.',
                ]
            );
        }

        $this->command->info("✅ Delivery Zones, Riders, ra Delivery Tracking Data Successfully Seeded!");
    }
}