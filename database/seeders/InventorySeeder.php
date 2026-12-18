<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Inventory\Store;
use App\Models\Inventory\Item;
use App\Models\Inventory\InventoryBatch;
use App\Models\Master\Unit;
use Illuminate\Database\Seeder;

class InventorySeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info(
            "🔄 Main Branch Inventory Stores, Items ra Batches seeding suru bhayo..."
        );

        // Main Branch only
        $mainBranch = Branch::where('code', 'MAIN')->first();

        if (!$mainBranch) {
            $this->command->error(
                '❌ Main Branch bhetena! Kripaya pahila BranchSeeder run garnuhos.'
            );

            return;
        }

        $this->seedForBranch($mainBranch);

        $this->command->info(
            "✅ Main Branch Inventory Successfully Seeded!"
        );
    }

    private function seedForBranch(Branch $branch): void
    {
        $branchId = $branch->id;

        // 1. Inventory Stores

        $mainStore = Store::updateOrCreate(
            [
                'branch_id' => $branchId,
                'code' => 'MAIN-' . $branchId,
            ],
            [
                'name' => 'Main Store',
                'type' => 'main',
                'is_active' => true,
            ]
        );

        $kitchenStore = Store::updateOrCreate(
            [
                'branch_id' => $branchId,
                'code' => 'KITCHEN-' . $branchId,
            ],
            [
                'name' => 'Kitchen Store',
                'type' => 'kitchen',
                'is_active' => true,
            ]
        );

        $barStore = Store::updateOrCreate(
            [
                'branch_id' => $branchId,
                'code' => 'BAR-' . $branchId,
            ],
            [
                'name' => 'Bar Store',
                'type' => 'bar',
                'is_active' => true,
            ]
        );

        // 2. Units Fetch

        $kg = Unit::where('name', 'Kilogram')
            ->orWhere('symbol', 'kg')
            ->first();

        $gram = Unit::where('name', 'Gram')
            ->orWhere('symbol', 'g')
            ->first();

        $liter = Unit::where('name', 'Liter')
            ->orWhere('symbol', 'L')
            ->first();

        $pcs = Unit::where('name', 'Pieces')
            ->orWhere('symbol', 'pcs')
            ->first();

        $packet = Unit::where('name', 'Packet')
            ->orWhere('symbol', 'pkt')
            ->first();

        // 3. Raw Materials

        $rawMaterials = [

            // Meats
            [
                'sku' => 'RAW-MEAT-01',
                'name' => 'Minced Buff',
                'category' => 'Meat',
                'unit' => $kg,
                'cost' => 900.00,
                'store' => $kitchenStore,
            ],
            [
                'sku' => 'RAW-MEAT-02',
                'name' => 'Chicken Breast',
                'category' => 'Meat',
                'unit' => $kg,
                'cost' => 450.00,
                'store' => $kitchenStore,
            ],
            [
                'sku' => 'RAW-MEAT-03',
                'name' => 'Mutton',
                'category' => 'Meat',
                'unit' => $kg,
                'cost' => 1200.00,
                'store' => $kitchenStore,
            ],

            // Grains & Flours
            [
                'sku' => 'RAW-GRN-01',
                'name' => 'Maida (Flour)',
                'category' => 'Grains',
                'unit' => $kg,
                'cost' => 80.00,
                'store' => $kitchenStore,
            ],
            [
                'sku' => 'RAW-GRN-02',
                'name' => 'Rice (Chamal)',
                'category' => 'Grains',
                'unit' => $kg,
                'cost' => 120.00,
                'store' => $kitchenStore,
            ],
            [
                'sku' => 'RAW-GRN-03',
                'name' => 'Basmati Rice',
                'category' => 'Grains',
                'unit' => $kg,
                'cost' => 250.00,
                'store' => $kitchenStore,
            ],

            // Vegetables
            [
                'sku' => 'RAW-VEG-01',
                'name' => 'Cabbage',
                'category' => 'Vegetables',
                'unit' => $kg,
                'cost' => 60.00,
                'store' => $kitchenStore,
            ],
            [
                'sku' => 'RAW-VEG-02',
                'name' => 'Carrot',
                'category' => 'Vegetables',
                'unit' => $kg,
                'cost' => 80.00,
                'store' => $kitchenStore,
            ],
            [
                'sku' => 'RAW-VEG-03',
                'name' => 'Onion',
                'category' => 'Vegetables',
                'unit' => $kg,
                'cost' => 70.00,
                'store' => $kitchenStore,
            ],

            // Beverages
            [
                'sku' => 'RAW-BEV-01',
                'name' => 'Coca Cola Bottle (250ml)',
                'category' => 'Beverages',
                'unit' => $pcs,
                'cost' => 35.00,
                'store' => $barStore,
            ],
            [
                'sku' => 'RAW-BEV-02',
                'name' => 'Coca Cola Bottle (500ml)',
                'category' => 'Beverages',
                'unit' => $pcs,
                'cost' => 60.00,
                'store' => $barStore,
            ],
            [
                'sku' => 'RAW-BEV-03',
                'name' => 'Mineral Water (1L)',
                'category' => 'Beverages',
                'unit' => $pcs,
                'cost' => 20.00,
                'store' => $barStore,
            ],
            [
                'sku' => 'RAW-BEV-04',
                'name' => 'Gorkha Beer (650ml)',
                'category' => 'Beverages',
                'unit' => $pcs,
                'cost' => 200.00,
                'store' => $barStore,
            ],

            // Others
            [
                'sku' => 'RAW-OTH-01',
                'name' => 'Cooking Oil',
                'category' => 'Others',
                'unit' => $liter,
                'cost' => 220.00,
                'store' => $kitchenStore,
            ],
            [
                'sku' => 'RAW-OTH-02',
                'name' => 'Spices Mix',
                'category' => 'Others',
                'unit' => $gram,
                'cost' => 0.50,
                'store' => $kitchenStore,
            ],
            [
                'sku' => 'RAW-OTH-03',
                'name' => 'Papad',
                'category' => 'Others',
                'unit' => $packet,
                'cost' => 20.00,
                'store' => $kitchenStore,
            ],
        ];

        // 4. Create Items and Initial Stock Batches

        foreach ($rawMaterials as $data) {

            // Create or Update Item
            $item = Item::updateOrCreate(
                [
                    'branch_id' => $branchId,
                    'sku' => $data['sku'],
                ],
                [
                    'name' => $data['name'],
                    'category' => $data['category'],
                    'unit_id' => $data['unit']?->id,
                    'average_cost' => $data['cost'],
                    'last_purchase_price' => $data['cost'],
                    'reorder_level' => 5.000,
                    'max_stock_level' => 50.000,
                    'track_expiry' => in_array(
                        $data['category'],
                        ['Meat', 'Vegetables']
                    ),
                    'is_active' => true,
                ]
            );

            // Initial Stock Quantity
            $initialQty = in_array(
                $data['unit']?->symbol,
                ['pcs', 'pkt']
            ) ? 100 : 20;

            // Create or Update Inventory Batch
            InventoryBatch::updateOrCreate(
                [
                    'item_id' => $item->id,
                    'store_id' => $data['store']->id,
                    'batch_no' => 'INIT-' . $data['sku'],
                ],
                [
                    'quantity' => $initialQty,
                    'unit_cost' => $data['cost'],
                    'expiry_date' => now()->addMonths(6),
                ]
            );
        }

        $this->command->info(
            "   ✓ Main Branch #{$branchId}: Stores, Items & Batches seeded successfully."
        );
    }
}
