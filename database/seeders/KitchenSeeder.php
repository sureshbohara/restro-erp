<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Order\Order;
use App\Models\Order\OrderItem;
use App\Models\Kitchen\PreparationCounter;
use App\Models\Kitchen\KitchenOrder;
use App\Models\Kitchen\KitchenOrderItem;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class KitchenSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Kitchen Orders (KOT) Data seeding suru bhayo...");

        $branches = Branch::orderBy('id')->get();

        if ($branches->isEmpty()) {
            $this->command->error('❌ Branch bhetena! Kripaya pahila BranchSeeder run garnuhos.');
            return;
        }

        $totalKots = 0;

        foreach ($branches as $branch) {
            $totalKots += $this->seedForBranch($branch);
        }

        $this->command->info("✅ Preparation Counters ra Kitchen Orders (KOTs) Successfully Seeded! Total KOTs: {$totalKots}");
    }

    private function seedForBranch(Branch $branch): int
    {
   
        $mainKitchen = PreparationCounter::updateOrCreate(
            ['branch_id' => $branch->id, 'name' => 'Main Kitchen'],
            ['printer_ip' => '192.168.1.101', 'is_active' => true]
        );

        $beverageStation = PreparationCounter::updateOrCreate(
            ['branch_id' => $branch->id, 'name' => 'Beverage Station'],
            ['printer_ip' => '192.168.1.103', 'is_active' => true]
        );

   
        $validStatuses = ['confirmed', 'in_kitchen', 'ready', 'served', 'billed', 'paid'];
        $orders = Order::where('branch_id', $branch->id)
            ->whereIn('status', $validStatuses)
            ->get();

        if ($orders->isEmpty()) {
            $this->command->warn("⚠️ Branch #{$branch->id} ma kunai valid Order bhetena. Skip gariyo.");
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

            $foodItems  = [];
            $drinkItems = [];

          
            foreach ($orderItems as $item) {
                $categoryName = strtolower($item->menuItem?->category?->name ?? '');
                $itemName     = strtolower($item->menuItem?->name ?? '');

                $isDrink = str_contains($categoryName, 'beverage')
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

          
            if (!empty($foodItems)) {
                if ($this->createKot($order, $foodItems, $mainKitchen)) {
                    $kotCount++;
                }
            }

        
            if (!empty($drinkItems)) {
                if ($this->createKot($order, $drinkItems, $beverageStation)) {
                    $kotCount++;
                }
            }
        }

        return $kotCount;
    }

    private function createKot(Order $order, array $items, PreparationCounter $counter): bool
    {

        $counterSlug = strtoupper(substr(preg_replace('/[^A-Z0-9]/i', '', $counter->name), 0, 6));
        $dateSlug    = Carbon::parse($order->created_at)->format('Ymd');
        $kotNo       = "KOT-{$counterSlug}-{$dateSlug}-OR" . str_pad($order->id, 5, '0', STR_PAD_LEFT);

        $isCompleted = in_array($order->status, ['served', 'billed', 'paid']);
        
        $startedAt = $order->confirmed_at ?? $order->created_at ?? now();


        $estimatedMinutes = collect($items)->max(function ($item) {
            return $item->menuItem->prep_time_minutes ?? 15;
        }) ?? 15;

  
        $preparationMinutes = $isCompleted
            ? max($estimatedMinutes, (int) Carbon::parse($startedAt)->diffInMinutes($order->served_at ?? now()))
            : 0;


        $kitchenOrder = KitchenOrder::updateOrCreate(
            ['kot_no' => $kotNo],  
            [
                'order_id'               => $order->id,
                'preparation_counter_id' => $counter->id,
                'status'                 => $isCompleted ? 'served' : 'preparing',
                'priority'               => $order->order_type === 'delivery' ? 1 : 0,
                'estimated_minutes'      => $estimatedMinutes,
                'preparation_minutes'    => $preparationMinutes,
                'started_at'             => $startedAt,
                'ready_at'               => $isCompleted ? ($order->served_at ?? $startedAt) : null,
                'served_at'              => $isCompleted ? ($order->served_at ?? $startedAt) : null,
                'notes'                  => 'Order Type: ' . ucfirst(str_replace('_', ' ', $order->order_type)),
            ]
        );


        foreach ($items as $orderItem) {
            KitchenOrderItem::updateOrCreate(
                [
                    'kitchen_order_id' => $kitchenOrder->id,
                    'order_item_id'    => $orderItem->id,
                ],
                [
                    'status'     => $isCompleted ? 'served' : 'preparing',
                    'started_at' => $startedAt,
                    'ready_at'   => $isCompleted ? ($order->served_at ?? $startedAt) : null,
                    'notes'      => $orderItem->notes,
                ]
            );
        }

        return true;
    }
}