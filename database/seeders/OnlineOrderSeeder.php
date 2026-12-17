<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Table\Table;
use App\Models\Order\Order;
use App\Models\Online\QrOrder;
use App\Models\Online\OnlineOrder;
use App\Models\Online\ScheduledOrder;
use Illuminate\Database\Seeder;
use Carbon\Carbon;
use Illuminate\Support\Str;

class OnlineOrderSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 QR, Online, ra Scheduled Orders seeding suru bhayo...");

        $branch = Branch::first();
        $table = Table::where('is_virtual', false)->first();

        if (!$branch) return;

        // Demo Order create
        $demoOrder = Order::create([
            'order_no' => 'ORD-ONLINE-' . Carbon::today()->format('Ymd') . '-001',
            'branch_id' => $branch->id,
            'order_type' => 'delivery',
            'status' => 'confirmed',
            'sub_total' => 500.00,
            'vat_amount' => 65.00,
            'total_amount' => 565.00,
            'paid_amount' => 0.00,
            'balance' => 565.00,
            'confirmed_at' => Carbon::now(),
        ]);

        // QR Code Order (Self-ordering at table)
        if ($table) {
            QrOrder::updateOrCreate(
                ['session_token' => 'qr-session-' . Str::random(8)],
                [
                    'branch_id' => $branch->id,
                    'table_id' => $table->id,
                    'order_id' => $demoOrder->id,
                    'customer_phone' => '9841000001',
                    'status' => 'ordered',
                ]
            );
        }

        // Online Order (e.g., Foodmandu / Pathao Integration)
        OnlineOrder::updateOrCreate(
            ['external_order_id' => 'FM-99887766'],
            [
                'branch_id' => $branch->id,
                'order_id' => $demoOrder->id,
                'source' => 'foodmandu',
                'customer_name' => 'Online Customer',
                'customer_phone' => '9800000000',
                'delivery_address' => 'Koteshwor, Kathmandu',
                'total_amount' => 565.00,
                'status' => 'accepted',
            ]
        );

        // Scheduled Order (Future delivery/pickup)
        ScheduledOrder::updateOrCreate(
            ['order_id' => $demoOrder->id],
            [
                'scheduled_at' => Carbon::now()->addHours(3), 
                'status' => 'pending',
            ]
        );

        $this->command->info("✅ QR, Online, ra Scheduled Orders Successfully Seeded!");
    }
}