<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Order\Order;
use App\Models\Order\OrderItem;
use App\Models\Kitchen\PreparationCounter;
use App\Models\Kitchen\KitchenOrder;
use App\Models\Kitchen\KitchenOrderItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class KitchenSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info(
            "🔄 Main Branch Kitchen Orders (KOT) seeding suru bhayo..."
        );

        // Main Branch only
        $mainBranch = Branch::where('code', 'MAIN')->first();

        if (!$mainBranch) {
            $this->command->error(
                '❌ Main Branch bhetena! Kripaya pahila BranchSeeder run garnuhos.'
            );

            return;
        }

        $totalKots = $this->seedForBranch($mainBranch);

        $this->command->info(
            "✅ Main Branch Preparation Counters ra KOTs Successfully Seeded! Total KOTs: {$totalKots}"
        );
    }

    private function seedForBranch(Branch $branch): int
    {
        // 1. Preparation Counters

        $mainKitchen = PreparationCounter::updateOrCreate(
            [
                'branch_id' => $branch->id,
                'name' => 'Main Kitchen',
            ],
            [
                'printer_ip' => '192.168.1.101',
                'is_active' => true,
            ]
        );

        $beverageStation = PreparationCounter::updateOrCreate(
            [
                'branch_id' => $branch->id,
                'name' => 'Beverage Station',
            ],
            [
                'printer_ip' => '192.168.1.103',
                'is_active' => true,
            ]
        );

        // 2. Valid Orders from Main Branch

        $validStatuses = [
            'confirmed',
            'in_kitchen',
            'ready',
            'served',
            'billed',
            'paid',
        ];

        $orders = Order::where('branch_id', $branch->id)
            ->whereIn('status', $validStatuses)
            ->get();

        if ($orders->isEmpty()) {
            $this->command->warn(
                "⚠️ Main Branch ma kunai valid Order bhetena. KOT creation skip gariyo."
            );

            return 0;
        }

        $kotCount = 0;

        foreach ($orders as $order) {

            $orderItems = OrderItem::where('order_id', $order->id)
                ->where('is_voided', false)
                ->with('menuItem.category')
                ->get();

            if ($orderItems->isEmpty()) {
                continue;
            }

            $foodItems = [];
            $drinkItems = [];

            // 3. Separate Food and Beverage Items

            foreach ($orderItems as $item) {

                $categoryName = strtolower(
                    $item->menuItem?->category?->name ?? ''
                );

                $itemName = strtolower(
                    $item->menuItem?->name ?? ''
                );

                $isDrink =
                    str_contains($categoryName, 'beverage')
                    || str_contains($categoryName, 'drink')
                    || str_contains($categoryName, 'bar')
                    || str_contains($itemName, 'cola')
                    || str_contains($itemName, 'coke')
                    || str_contains($itemName, 'juice')
                    || str_contains($itemName, 'tea')
                    || str_contains($itemName, 'coffee')
                    || str_contains($itemName, 'beer')
                    || str_contains($itemName, 'water');

                if ($isDrink) {
                    $drinkItems[] = $item;
                } else {
                    $foodItems[] = $item;
                }
            }

            // 4. Create Food KOT

            if (!empty($foodItems)) {
                if ($this->createKot(
                    $order,
                    $foodItems,
                    $mainKitchen
                )) {
                    $kotCount++;
                }
            }

            // 5. Create Beverage KOT

            if (!empty($drinkItems)) {
                if ($this->createKot(
                    $order,
                    $drinkItems,
                    $beverageStation
                )) {
                    $kotCount++;
                }
            }
        }

        return $kotCount;
    }

    private function createKot(
        Order $order,
        array $items,
        PreparationCounter $counter
    ): bool {

        $counterSlug = strtoupper(
            substr(
                preg_replace('/[^A-Z0-9]/i', '', $counter->name),
                0,
                6
            )
        );

        $dateSlug = Carbon::parse($order->created_at)
            ->format('Ymd');

        $kotNo = "KOT-{$counterSlug}-{$dateSlug}-OR"
            . str_pad($order->id, 5, '0', STR_PAD_LEFT);

        $isCompleted = in_array(
            $order->status,
            ['served', 'billed', 'paid']
        );

        $startedAt = $order->confirmed_at
            ?? $order->created_at
            ?? now();

        // Maximum preparation time among items

        $estimatedMinutes = collect($items)->max(function ($item) {
            return $item->menuItem?->prep_time_minutes ?? 15;
        }) ?? 15;

        // KOT Status

        $kotStatus = $isCompleted
            ? 'served'
            : 'preparing';

        DB::transaction(function () use (
            $order,
            $items,
            $counter,
            $kotNo,
            $isCompleted,
            $startedAt,
            $estimatedMinutes,
            $kotStatus
        ) {

            // 6. Create or Update Kitchen Order

            $kitchenOrder = KitchenOrder::updateOrCreate(
                [
                    'kot_no' => $kotNo,
                ],
                [
                    'order_id' => $order->id,
                    'preparation_counter_id' => $counter->id,
                    'status' => $kotStatus,
                    'priority' => $order->order_type === 'delivery' ? 1 : 0,
                    'estimated_minutes' => $estimatedMinutes,
                    'started_at' => $startedAt,
                    'ready_at' => $isCompleted
                        ? ($order->served_at ?? $startedAt)
                        : null,
                    'served_at' => $isCompleted
                        ? ($order->served_at ?? $startedAt)
                        : null,
                    'notes' => 'Order Type: '
                        . ucfirst(
                            str_replace('_', ' ', $order->order_type)
                        ),
                ]
            );

            // 7. Create or Update Kitchen Order Items

            foreach ($items as $orderItem) {

                KitchenOrderItem::updateOrCreate(
                    [
                        'kitchen_order_id' => $kitchenOrder->id,
                        'order_item_id' => $orderItem->id,
                    ],
                    [
                       
                        'status' => $isCompleted
                            ? 'ready'
                            : 'preparing',

                        'started_at' => $startedAt,

                        'ready_at' => $isCompleted
                            ? ($order->served_at ?? $startedAt)
                            : null,

                        'notes' => $orderItem->notes,
                    ]
                );
            }
        });

        return true;
    }
}
