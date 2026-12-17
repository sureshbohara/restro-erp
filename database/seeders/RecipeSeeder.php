<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Menu\MenuItem;
use App\Models\Inventory\Item;
use App\Models\Recipe\Recipe;
use App\Models\Recipe\RecipeIngredient;
use App\Models\Master\Unit;
use Illuminate\Database\Seeder;

class RecipeSeeder extends Seeder
{
    public function run(): void
    {
        $branches = Branch::orderBy('id')->get();

        if ($branches->isEmpty()) {
            $this->command->error('❌ Branch bhetena! Kripaya pahila BranchSeeder run garnuhos.');
            return;
        }

        foreach ($branches as $branch) {
            $this->seedForBranch($branch);
        }

        $this->command->info("✅ Recipes ra Ingredients Successfully Seeded!");
    }

    private function seedForBranch(Branch $branch): void
    {
        $branchId = $branch->id;

        // Units
        $gram = Unit::where('name', 'Gram')->orWhere('symbol', 'g')->first();
        $pcs = Unit::where('name', 'Pieces')->orWhere('symbol', 'pcs')->first();

        // Recipes Data (Menu SKU based mapping)
        $recipes = [
            [
                'menu_sku' => 'MOMO-BUFF-01',
                'recipe_name' => 'Buff Momo (Steam) - Full Plate',
                'yield_qty' => 1,
                'ingredients' => [
                    'RAW-MEAT-01' => ['qty' => 200, 'unit' => $gram, 'cost' => 180.00], // 200g Minced Buff
                    'RAW-GRN-01'  => ['qty' => 150, 'unit' => $gram, 'cost' => 12.00],  // 150g Maida
                    'RAW-VEG-01'  => ['qty' => 50,  'unit' => $gram, 'cost' => 3.00],   // 50g Cabbage
                    'RAW-OTH-02'  => ['qty' => 10,  'unit' => $gram, 'cost' => 5.00],   // 10g Spices
                ],
            ],
            [
                'menu_sku' => 'MOMO-CHK-02',
                'recipe_name' => 'Chicken Momo (Steam) - Full Plate',
                'yield_qty' => 1,
                'ingredients' => [
                    'RAW-MEAT-02' => ['qty' => 200, 'unit' => $gram, 'cost' => 90.00],  // 200g Chicken
                    'RAW-GRN-01'  => ['qty' => 150, 'unit' => $gram, 'cost' => 12.00],  // 150g Maida
                    'RAW-VEG-01'  => ['qty' => 50,  'unit' => $gram, 'cost' => 3.00],   // 50g Cabbage
                    'RAW-OTH-02'  => ['qty' => 10,  'unit' => $gram, 'cost' => 5.00],   // 10g Spices
                ],
            ],
            [
                'menu_sku' => 'MOMO-VEG-03',
                'recipe_name' => 'Veg Momo (Steam) - Full Plate',
                'yield_qty' => 1,
                'ingredients' => [
                    'RAW-GRN-01'  => ['qty' => 200, 'unit' => $gram, 'cost' => 16.00],  // 200g Maida
                    'RAW-VEG-01'  => ['qty' => 100, 'unit' => $gram, 'cost' => 6.00],   // 100g Cabbage
                    'RAW-VEG-02'  => ['qty' => 50,  'unit' => $gram, 'cost' => 4.00],   // 50g Carrot
                    'RAW-OTH-02'  => ['qty' => 10,  'unit' => $gram, 'cost' => 5.00],   // 10g Spices
                ],
            ],
            [
                'menu_sku' => 'SNK-SEK-01',
                'recipe_name' => 'Chicken Sekuwa',
                'yield_qty' => 1,
                'ingredients' => [
                    'RAW-MEAT-02' => ['qty' => 250, 'unit' => $gram, 'cost' => 112.50], // 250g Chicken
                    'RAW-OTH-01'  => ['qty' => 20,  'unit' => $gram, 'cost' => 4.40],   // 20ml Oil
                    'RAW-OTH-02'  => ['qty' => 15,  'unit' => $gram, 'cost' => 7.50],   // 15g Spices
                ],
            ],
            [
                'menu_sku' => 'BEV-COKE-01',
                'recipe_name' => 'Coca Cola (Selling)',
                'yield_qty' => 1,
                'ingredients' => [
                    'RAW-BEV-01' => ['qty' => 1, 'unit' => $pcs, 'cost' => 35.00], // 1 Bottle
                ],
            ],
            [
                'menu_sku' => 'SNK-PAP-01',
                'recipe_name' => 'Papad',
                'yield_qty' => 1,
                'ingredients' => [
                    'RAW-OTH-03' => ['qty' => 1, 'unit' => $pcs, 'cost' => 20.00], // 1 Packet
                ],
            ],
        ];

        $recipeCount = 0;

        foreach ($recipes as $data) {

            $menuItem = MenuItem::where('branch_id', $branchId)->where('sku', $data['menu_sku'])->first();
            
            if (!$menuItem) {
                $this->command->warn("⚠️ Menu SKU '{$data['menu_sku']}' bhetiyena. Skipping recipe.");
                continue;
            }

            // Recipe Create/Update
            $recipe = Recipe::updateOrCreate(
                ['branch_id' => $branchId, 'menu_item_id' => $menuItem->id],
                [
                    'name'           => $data['recipe_name'],
                    'yield_quantity' => $data['yield_qty'],
                    'is_active'      => true,
                ]
            );


            $recipe->ingredients()->delete();

            $totalCost = 0;

            foreach ($data['ingredients'] as $itemSku => $ingData) {
                $inventoryItem = Item::where('branch_id', $branchId)->where('sku', $itemSku)->first();
                
                if ($inventoryItem) {
                    RecipeIngredient::create([
                        'recipe_id'       => $recipe->id,
                        'item_id'         => $inventoryItem->id,
                        'quantity'        => $ingData['qty'],
                        'unit_id'         => $ingData['unit']?->id,
                        'unit_cost'       => $ingData['cost'] / $ingData['qty'], 
                        'total_cost'      => $ingData['cost'],
                        'wastage_percent' => 5.00, 
                    ]);
                    $totalCost += $ingData['cost'];
                }
            }

            // Total Cost Update
            $recipe->update(['total_cost' => $totalCost]);
            $recipeCount++;
        }

        $this->command->info("   ✓ Branch #{$branchId}: {$recipeCount} recipes seeded.");
    }
}