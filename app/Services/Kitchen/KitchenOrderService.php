<?php

namespace App\Services\Kitchen;

use App\Models\Kitchen\KitchenOrder;
use App\Models\Kitchen\KitchenOrderItem;
use App\Models\Kitchen\PreparationCounter;
use App\Models\Order\Order;
use App\Models\Recipe\Recipe;
use App\Models\Table\Table;
use App\Services\Recipe\RecipeService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class KitchenOrderService
{
   
    public function createKotFromOrder(Order $order): array
    {
        return DB::transaction(function () use ($order) {
            $kots = [];

            $order->load('items.menuItem.preparationCounter');

            if ($order->items->isEmpty()) {
                return $kots;
            }

            $groupedItems = $order->items->groupBy(function ($item) {
                return $item->menuItem?->preparation_counter_id;
            });

            foreach ($groupedItems as $counterId => $items) {
                if (!$counterId) {
                    $counter = $this->getDefaultCounter($order->branch_id);
                    $counterId = $counter?->id;
                }

                if (!$counterId) {
                    continue;
                }

                $kot = KitchenOrder::create([
                    'kot_no'                 => 'KOT-' . strtoupper(Str::random(6)),
                    'order_id'               => $order->id,
                    'preparation_counter_id' => $counterId,
                    'status'                 => 'pending',
                    'priority'               => 0,
                    'estimated_minutes'      => $this->calculateEstimatedTime($items),
                    'notes'                  => $order->order_notes,
                ]);

                foreach ($items as $item) {
                    KitchenOrderItem::create([
                        'kitchen_order_id' => $kot->id,
                        'order_item_id'    => $item->id,
                        'status'           => 'pending',
                        'notes'            => $item->notes ?? null,
                    ]);
                }

                $kots[] = $kot->load(['items.orderItem.menuItem', 'counter']);
            }

            return $kots;
        });
    }

    private function getDefaultCounter(int $branchId): ?PreparationCounter
    {
        $counter = PreparationCounter::where('branch_id', $branchId)
            ->where('is_active', true)
            ->where('name', 'like', '%kitchen%')
            ->first();

        if (!$counter) {
            $counter = PreparationCounter::where('branch_id', $branchId)
                ->where('is_active', true)
                ->orderBy('id')
                ->first();
        }

        return $counter;
    }


    private function calculateEstimatedTime($items): int
    {
        $maxTime = 0;

        foreach ($items as $item) {
            $prepTime = $item->menuItem?->prep_time_minutes ?? 0;

            if ($prepTime > $maxTime) {
                $maxTime = $prepTime;
            }
        }

        return $maxTime > 0 ? $maxTime : 15;
    }

 
    public function startPreparing(KitchenOrder $kot): KitchenOrder
    {
        DB::transaction(function () use ($kot) {
            $kot->status = 'preparing';
            $kot->started_at = now();
            $kot->save();

            $kot->items()
                ->where('status', 'pending')
                ->update([
                    'status'     => 'preparing',
                    'started_at' => now(),
                ]);

            $order = $kot->order;

            if ($order && !in_array($order->status, ['in_kitchen', 'ready', 'served', 'paid', 'cancelled'])) {
                $order->status = 'in_kitchen';
                $order->save();
            }
        });

        return $kot->fresh() ?? $kot;
    }

   
    public function markItemReady(KitchenOrderItem $item): KitchenOrder
    {
        DB::transaction(function () use ($item) {
            $item->status = 'ready';
            $item->ready_at = now();
            $item->save();

            $kot = $item->kitchenOrder;

            $allDone = $kot->items()
                ->whereIn('status', ['ready', 'rejected'])
                ->count() === $kot->items()->count();

            if ($allDone && $kot->status !== 'ready') {
                $kot->status = 'ready';
                $kot->ready_at = now();
                $kot->save();
            }
        });

        return $item->kitchenOrder->fresh(['items.orderItem.menuItem']) ?? $item->kitchenOrder;
    }

 
    public function markAsReady(KitchenOrder $kot): KitchenOrder
    {
        DB::transaction(function () use ($kot) {
            $kot->items()
                ->where('status', '!=', 'ready')
                ->update([
                    'status'   => 'ready',
                    'ready_at' => now(),
                ]);

            $kot->status = 'ready';
            $kot->ready_at = now();
            $kot->save();
        });

        return $kot->fresh(['items.orderItem.menuItem']) ?? $kot;
    }

 
    public function markAsServed(KitchenOrder $kot): KitchenOrder
    {
        DB::transaction(function () use ($kot) {
            $kot->status = 'served';
            $kot->served_at = now();
            $kot->save();

    
            $this->deductInventoryStockForKot($kot);

            $order = $kot->order;

            if (!$order) {
                return;
            }

            $allKotsServed = $order->kitchenOrders()
                ->where('status', '!=', 'served')
                ->count() === 0;

            if ($allKotsServed) {
                $order->served_at = now();

                if (!in_array($order->status, ['paid', 'cancelled'])) {
                    $order->status = 'served';
                }

                $order->save();

    
                if ($order->table_id) {
                    Table::where('id', $order->table_id)
                        ->update(['status' => 'cleaning']);
                }
            }
        });

        return $kot->fresh() ?? $kot;
    }

  
    public function cancelKot(KitchenOrder $kot, string $reason): KitchenOrder
    {
        DB::transaction(function () use ($kot, $reason) {
            $kot->status = 'cancelled';
            $kot->notes = ($kot->notes ? $kot->notes . ' | ' : '') . 'Cancelled: ' . $reason;
            $kot->save();

            $kot->items()->update(['status' => 'rejected']);
        });

        return $kot->fresh() ?? $kot;
    }

   
    private function deductInventoryStockForKot(KitchenOrder $kot): void
    {
        $order = $kot->order;

        if (!$order) {
            return;
        }

        $kitchenStoreId = $this->getKitchenStoreId($order->branch_id);

        if (!$kitchenStoreId) {
            Log::warning('Kitchen Store not found for branch #' . $order->branch_id);
            return;
        }

        $recipeService = app(RecipeService::class);
        $deductionErrors = [];

        foreach ($kot->items as $kotItem) {
            $orderItem = $kotItem->orderItem;

            if (!$orderItem) {
                continue;
            }

            $menuItem = $orderItem->menuItem;

            if (!$menuItem) {
                continue;
            }

            $recipe = Recipe::where('menu_item_id', $menuItem->id)
                ->where('is_active', true)
                ->first();

            if (!$recipe) {
                Log::info("No recipe found for menu item: {$menuItem->name} (ID: {$menuItem->id})");
                continue;
            }

            $orderQuantity = (float) $orderItem->quantity;

            try {
                $recipeService->deductStockForOrder($recipe, $orderQuantity, $kitchenStoreId);
            } catch (\RuntimeException $e) {
                $deductionErrors[] = [
                    'item'  => $menuItem->name,
                    'error' => $e->getMessage(),
                ];

                Log::warning('Inventory deduction failed: ' . $e->getMessage(), [
                    'recipe_id'    => $recipe->id,
                    'menu_item_id' => $menuItem->id,
                    'quantity'     => $orderQuantity,
                    'store_id'     => $kitchenStoreId,
                ]);
            }
        }

        if (!empty($deductionErrors)) {
            $errorMessage = '⚠️ Stock deduction failed for: ';
            $errorMessage .= implode(', ', array_column($deductionErrors, 'item'));

            $kot->notes = ($kot->notes ? $kot->notes . ' | ' : '') . $errorMessage;
            $kot->save();
        }
    }

   
    private function getKitchenStoreId(int $branchId): ?int
    {
        $kitchenStore = \App\Models\Inventory\Store::where('branch_id', $branchId)
            ->where('type', 'kitchen')
            ->where('is_active', true)
            ->first();

        if ($kitchenStore) {
            return $kitchenStore->id;
        }

        $anyStore = \App\Models\Inventory\Store::where('branch_id', $branchId)
            ->where('is_active', true)
            ->orderBy('id')
            ->first();

        return $anyStore?->id;
    }
}