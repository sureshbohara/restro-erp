<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Master\TaxRate;
use App\Models\Kitchen\PreparationCounter;
use App\Models\Menu\MenuCategory;
use App\Models\Menu\MenuItem;
use App\Models\Menu\MenuItemVariant;
use App\Models\Menu\ModifierGroup;
use App\Models\Menu\Modifier;
use App\Models\Menu\PriceList;
use App\Models\Menu\PriceListItem;
use App\Models\Menu\ComboMeal;
use App\Models\Menu\ComboMealItem;
use Illuminate\Database\Seeder;

class MenuSeeder extends Seeder
{
    public function run(): void
    {
        // Only Main Branch
        $mainBranch = Branch::where('code', 'MAIN')->first();

        if (!$mainBranch) {
            $this->command->error(
                'Main Branch bhetena! Kripaya pahila BranchSeeder run garnuhos.'
            );

            return;
        }

        $this->seedForBranch($mainBranch);

        $this->command->info(
            'Menu Categories, Items, Modifiers, Price Lists ra Combos Main Branch ma successfully seeded!'
        );
    }

    private function seedForBranch(Branch $branch): void
    {
        $branchId = $branch->id;

        // Tax Rate
        $vat13 = TaxRate::where('name', 'VAT 13%')->first();
        $taxRateId = $vat13?->id;

        // Preparation Counters - Main Branch only
        $mainKitchen = PreparationCounter::firstOrCreate(
            [
                'branch_id' => $branchId,
                'name' => 'Main Kitchen',
            ],
            [
                'printer_ip' => '192.168.1.101',
                'is_active' => true,
            ]
        );

        $barCounter = PreparationCounter::firstOrCreate(
            [
                'branch_id' => $branchId,
                'name' => 'Bar Counter',
            ],
            [
                'printer_ip' => '192.168.1.102',
                'is_active' => true,
            ]
        );

        // =====================================================
        // MENU CATEGORIES
        // =====================================================

        $categories = [
            ['name' => 'Momo & Snacks', 'sort_order' => 1],
            ['name' => 'Main Course', 'sort_order' => 2],
            ['name' => 'Rice & Biryani', 'sort_order' => 3],
            ['name' => 'Noodles', 'sort_order' => 4],
            ['name' => 'Beverages', 'sort_order' => 5],
            ['name' => 'Desserts', 'sort_order' => 6],
        ];

        $createdCategories = [];

        foreach ($categories as $cat) {
            $createdCategories[$cat['name']] = MenuCategory::updateOrCreate(
                [
                    'branch_id' => $branchId,
                    'name' => $cat['name'],
                ],
                [
                    'sort_order' => $cat['sort_order'],
                    'is_active' => true,
                ]
            );
        }

        // =====================================================
        // MODIFIER GROUPS - GLOBAL MASTER DATA
        // =====================================================

        // Spice Level
        $spiceGroup = ModifierGroup::updateOrCreate(
            ['name' => 'Spice Level'],
            [
                'is_required' => true,
                'min_selection' => 1,
                'max_selection' => 1,
            ]
        );

        $spiceModifiers = [
            ['name' => 'Mild (Kam Piro)', 'price' => 0.00],
            ['name' => 'Medium (Thau Piro)', 'price' => 0.00],
            ['name' => 'Hot (Dherai Piro)', 'price' => 0.00],
        ];

        foreach ($spiceModifiers as $mod) {
            Modifier::updateOrCreate(
                [
                    'modifier_group_id' => $spiceGroup->id,
                    'name' => $mod['name'],
                ],
                [
                    'price' => $mod['price'],
                    'is_active' => true,
                ]
            );
        }

        // Extra Add-ons
        $addonsGroup = ModifierGroup::updateOrCreate(
            ['name' => 'Extra Add-ons'],
            [
                'is_required' => false,
                'min_selection' => 0,
                'max_selection' => 5,
            ]
        );

        $addonModifiers = [
            ['name' => 'Extra Cheese', 'price' => 50.00],
            ['name' => 'Extra Meat (Buff)', 'price' => 100.00],
            ['name' => 'Extra Egg', 'price' => 30.00],
            ['name' => 'Extra Gravy', 'price' => 40.00],
        ];

        foreach ($addonModifiers as $mod) {
            Modifier::updateOrCreate(
                [
                    'modifier_group_id' => $addonsGroup->id,
                    'name' => $mod['name'],
                ],
                [
                    'price' => $mod['price'],
                    'is_active' => true,
                ]
            );
        }

        // Drink Size
        $sizeGroup = ModifierGroup::updateOrCreate(
            ['name' => 'Drink Size'],
            [
                'is_required' => false,
                'min_selection' => 0,
                'max_selection' => 1,
            ]
        );

        $sizeModifiers = [
            ['name' => 'Regular', 'price' => 0.00],
            ['name' => 'Large', 'price' => 30.00],
        ];

        foreach ($sizeModifiers as $mod) {
            Modifier::updateOrCreate(
                [
                    'modifier_group_id' => $sizeGroup->id,
                    'name' => $mod['name'],
                ],
                [
                    'price' => $mod['price'],
                    'is_active' => true,
                ]
            );
        }

        // Sugar Level
        $sugarGroup = ModifierGroup::updateOrCreate(
            ['name' => 'Sugar Level'],
            [
                'is_required' => false,
                'min_selection' => 0,
                'max_selection' => 1,
            ]
        );

        $sugarModifiers = [
            ['name' => 'No Sugar', 'price' => 0.00],
            ['name' => 'Less Sugar', 'price' => 0.00],
            ['name' => 'Normal Sugar', 'price' => 0.00],
            ['name' => 'Extra Sugar', 'price' => 0.00],
        ];

        foreach ($sugarModifiers as $mod) {
            Modifier::updateOrCreate(
                [
                    'modifier_group_id' => $sugarGroup->id,
                    'name' => $mod['name'],
                ],
                [
                    'price' => $mod['price'],
                    'is_active' => true,
                ]
            );
        }

        // =====================================================
        // MENU ITEMS
        // =====================================================

        $menuItems = [

            // ---------- MOMO & SNACKS ----------

            [
                'sku' => 'MOMO-BUFF-01',
                'name' => 'Buff Momo (Steam)',
                'category' => 'Momo & Snacks',
                'description' => 'Traditional Nepali steamed dumplings with buff filling, served with achar.',
                'price' => 150.00,
                'cost_price' => 60.00,
                'is_veg' => false,
                'prep_time_minutes' => 15,
                'counter' => 'main',
                'variants' => [
                    ['name' => 'Half Plate', 'price' => 80.00, 'cost_price' => 30.00],
                    ['name' => 'Full Plate', 'price' => 150.00, 'cost_price' => 60.00],
                ],
                'modifiers' => ['Spice Level', 'Extra Add-ons'],
            ],

            [
                'sku' => 'MOMO-CHK-02',
                'name' => 'Chicken Momo (Steam)',
                'category' => 'Momo & Snacks',
                'description' => 'Juicy steamed momos with minced chicken and aromatic spices.',
                'price' => 160.00,
                'cost_price' => 65.00,
                'is_veg' => false,
                'prep_time_minutes' => 15,
                'counter' => 'main',
                'variants' => [
                    ['name' => 'Half Plate', 'price' => 90.00, 'cost_price' => 35.00],
                    ['name' => 'Full Plate', 'price' => 160.00, 'cost_price' => 65.00],
                ],
                'modifiers' => ['Spice Level', 'Extra Add-ons'],
            ],

            [
                'sku' => 'MOMO-VEG-03',
                'name' => 'Veg Momo (Steam)',
                'category' => 'Momo & Snacks',
                'description' => 'Steamed dumplings with fresh cabbage, carrot, and spices.',
                'price' => 120.00,
                'cost_price' => 45.00,
                'is_veg' => true,
                'prep_time_minutes' => 12,
                'counter' => 'main',
                'variants' => [
                    ['name' => 'Half Plate', 'price' => 70.00, 'cost_price' => 25.00],
                    ['name' => 'Full Plate', 'price' => 120.00, 'cost_price' => 45.00],
                ],
                'modifiers' => ['Spice Level'],
            ],

            [
                'sku' => 'MOMO-PAN-04',
                'name' => 'Chicken Pan Fried Momo',
                'category' => 'Momo & Snacks',
                'description' => 'Crispy pan-fried momos with chicken filling.',
                'price' => 180.00,
                'cost_price' => 75.00,
                'is_veg' => false,
                'prep_time_minutes' => 18,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level', 'Extra Add-ons'],
            ],

            [
                'sku' => 'SNK-CHW-01',
                'name' => 'Chowmein (Veg)',
                'category' => 'Momo & Snacks',
                'description' => 'Stir-fried noodles with fresh vegetables and soy sauce.',
                'price' => 130.00,
                'cost_price' => 50.00,
                'is_veg' => true,
                'prep_time_minutes' => 15,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            [
                'sku' => 'SNK-CHW-02',
                'name' => 'Chowmein (Chicken)',
                'category' => 'Momo & Snacks',
                'description' => 'Stir-fried noodles with chicken and seasonal vegetables.',
                'price' => 180.00,
                'cost_price' => 75.00,
                'is_veg' => false,
                'prep_time_minutes' => 15,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            [
                'sku' => 'SNK-SEK-01',
                'name' => 'Chicken Sekuwa',
                'category' => 'Momo & Snacks',
                'description' => 'Grilled chicken skewers marinated in Nepali spices.',
                'price' => 250.00,
                'cost_price' => 110.00,
                'is_veg' => false,
                'prep_time_minutes' => 20,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level', 'Extra Add-ons'],
            ],

            [
                'sku' => 'SNK-SAD-01',
                'name' => 'Sadeko Bhatmas',
                'category' => 'Momo & Snacks',
                'description' => 'Spicy fried soybeans with onion, chili, and timur.',
                'price' => 100.00,
                'cost_price' => 30.00,
                'is_veg' => true,
                'prep_time_minutes' => 8,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            [
                'sku' => 'SNK-PAP-01',
                'name' => 'Papad',
                'category' => 'Momo & Snacks',
                'description' => 'Crispy lentil wafers, served with achar.',
                'price' => 60.00,
                'cost_price' => 20.00,
                'is_veg' => true,
                'prep_time_minutes' => 3,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'SNK-PAN-01',
                'name' => 'Paneer Chilli',
                'category' => 'Momo & Snacks',
                'description' => 'Crispy paneer cubes tossed in spicy sauce.',
                'price' => 220.00,
                'cost_price' => 90.00,
                'is_veg' => true,
                'prep_time_minutes' => 15,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            // ---------- MAIN COURSE ----------

            [
                'sku' => 'MAIN-THAK-01',
                'name' => 'Chicken Thakali Set',
                'category' => 'Main Course',
                'description' => 'Traditional Thakali set with rice, dal, chicken curry, pickles, and vegetables.',
                'price' => 350.00,
                'cost_price' => 150.00,
                'is_veg' => false,
                'prep_time_minutes' => 25,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Extra Add-ons'],
            ],

            [
                'sku' => 'MAIN-THAK-02',
                'name' => 'Mutton Thakali Set',
                'category' => 'Main Course',
                'description' => 'Authentic Thakali set with tender mutton curry and sides.',
                'price' => 450.00,
                'cost_price' => 200.00,
                'is_veg' => false,
                'prep_time_minutes' => 30,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Extra Add-ons'],
            ],

            [
                'sku' => 'MAIN-THAK-03',
                'name' => 'Veg Thakali Set',
                'category' => 'Main Course',
                'description' => 'Vegetarian Thakali set with dal, seasonal vegetables, and pickles.',
                'price' => 280.00,
                'cost_price' => 100.00,
                'is_veg' => true,
                'prep_time_minutes' => 20,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'MAIN-DAL-01',
                'name' => 'Dal Bhat',
                'category' => 'Main Course',
                'description' => 'Classic Nepali meal — rice, lentil soup, seasonal vegetable, and pickle.',
                'price' => 200.00,
                'cost_price' => 70.00,
                'is_veg' => true,
                'prep_time_minutes' => 15,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'MAIN-CHK-01',
                'name' => 'Chicken Chilli',
                'category' => 'Main Course',
                'description' => 'Tender chicken pieces cooked in spicy chilli sauce with capsicum.',
                'price' => 320.00,
                'cost_price' => 130.00,
                'is_veg' => false,
                'prep_time_minutes' => 20,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level', 'Extra Add-ons'],
            ],

            [
                'sku' => 'MAIN-CHK-02',
                'name' => 'Chicken Curry',
                'category' => 'Main Course',
                'description' => 'Home-style chicken curry with rich Nepali spices.',
                'price' => 280.00,
                'cost_price' => 120.00,
                'is_veg' => false,
                'prep_time_minutes' => 20,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            [
                'sku' => 'MAIN-FSH-01',
                'name' => 'Fish Curry',
                'category' => 'Main Course',
                'description' => 'Fresh fish cooked in traditional Nepali curry.',
                'price' => 340.00,
                'cost_price' => 150.00,
                'is_veg' => false,
                'prep_time_minutes' => 25,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            [
                'sku' => 'MAIN-PAN-01',
                'name' => 'Paneer Butter Masala',
                'category' => 'Main Course',
                'description' => 'Creamy paneer cooked in tomato-based buttery gravy.',
                'price' => 280.00,
                'cost_price' => 110.00,
                'is_veg' => true,
                'prep_time_minutes' => 18,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            // ---------- RICE & BIRYANI ----------

            [
                'sku' => 'RICE-BIR-01',
                'name' => 'Chicken Biryani',
                'category' => 'Rice & Biryani',
                'description' => 'Aromatic basmati rice layered with marinated chicken and spices.',
                'price' => 320.00,
                'cost_price' => 140.00,
                'is_veg' => false,
                'prep_time_minutes' => 25,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'RICE-BIR-02',
                'name' => 'Mutton Biryani',
                'category' => 'Rice & Biryani',
                'description' => 'Rich and flavorful biryani with tender mutton pieces.',
                'price' => 450.00,
                'cost_price' => 210.00,
                'is_veg' => false,
                'prep_time_minutes' => 30,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'RICE-FR-01',
                'name' => 'Chicken Fried Rice',
                'category' => 'Rice & Biryani',
                'description' => 'Wok-tossed rice with chicken, egg, and vegetables.',
                'price' => 220.00,
                'cost_price' => 80.00,
                'is_veg' => false,
                'prep_time_minutes' => 15,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'RICE-FR-02',
                'name' => 'Veg Fried Rice',
                'category' => 'Rice & Biryani',
                'description' => 'Classic fried rice with mixed vegetables.',
                'price' => 180.00,
                'cost_price' => 60.00,
                'is_veg' => true,
                'prep_time_minutes' => 12,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'RICE-PLN-01',
                'name' => 'Steamed Rice',
                'category' => 'Rice & Biryani',
                'description' => 'Plain steamed basmati rice.',
                'price' => 80.00,
                'cost_price' => 25.00,
                'is_veg' => true,
                'prep_time_minutes' => 5,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            // ---------- NOODLES ----------

            [
                'sku' => 'NDL-THK-01',
                'name' => 'Thukpa',
                'category' => 'Noodles',
                'description' => 'Warm noodle soup with vegetables and meat — Tibetan style.',
                'price' => 180.00,
                'cost_price' => 70.00,
                'is_veg' => false,
                'prep_time_minutes' => 15,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            [
                'sku' => 'NDL-CHW-01',
                'name' => 'Chow Mein (Chicken)',
                'category' => 'Noodles',
                'description' => 'Stir-fried noodles with chicken, egg, and vegetables.',
                'price' => 180.00,
                'cost_price' => 70.00,
                'is_veg' => false,
                'prep_time_minutes' => 15,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            [
                'sku' => 'NDL-CHW-02',
                'name' => 'Chow Mein (Veg)',
                'category' => 'Noodles',
                'description' => 'Classic vegetable chow mein.',
                'price' => 130.00,
                'cost_price' => 45.00,
                'is_veg' => true,
                'prep_time_minutes' => 12,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => ['Spice Level'],
            ],

            // ---------- BEVERAGES ----------

            [
                'sku' => 'BEV-COKE-01',
                'name' => 'Coca Cola',
                'category' => 'Beverages',
                'description' => 'Chilled Coca Cola.',
                'price' => 60.00,
                'cost_price' => 35.00,
                'is_veg' => true,
                'prep_time_minutes' => 1,
                'counter' => 'bar',
                'variants' => [
                    ['name' => 'Small (250ml)', 'price' => 60.00, 'cost_price' => 35.00],
                    ['name' => 'Large (500ml)', 'price' => 100.00, 'cost_price' => 60.00],
                ],
                'modifiers' => [],
            ],

            [
                'sku' => 'BEV-FAN-01',
                'name' => 'Fanta',
                'category' => 'Beverages',
                'description' => 'Orange-flavored carbonated soft drink.',
                'price' => 60.00,
                'cost_price' => 35.00,
                'is_veg' => true,
                'prep_time_minutes' => 1,
                'counter' => 'bar',
                'variants' => [
                    ['name' => 'Small (250ml)', 'price' => 60.00, 'cost_price' => 35.00],
                    ['name' => 'Large (500ml)', 'price' => 100.00, 'cost_price' => 60.00],
                ],
                'modifiers' => [],
            ],

            [
                'sku' => 'BEV-SPR-01',
                'name' => 'Sprite',
                'category' => 'Beverages',
                'description' => 'Lemon-lime carbonated soft drink.',
                'price' => 60.00,
                'cost_price' => 35.00,
                'is_veg' => true,
                'prep_time_minutes' => 1,
                'counter' => 'bar',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'BEV-WTR-01',
                'name' => 'Mineral Water (1L)',
                'category' => 'Beverages',
                'description' => 'Packaged mineral water.',
                'price' => 40.00,
                'cost_price' => 20.00,
                'is_veg' => true,
                'prep_time_minutes' => 1,
                'counter' => 'bar',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'BEV-TEA-01',
                'name' => 'Masala Tea',
                'category' => 'Beverages',
                'description' => 'Hot Nepali masala tea with milk and spices.',
                'price' => 50.00,
                'cost_price' => 15.00,
                'is_veg' => true,
                'prep_time_minutes' => 5,
                'counter' => 'bar',
                'variants' => [],
                'modifiers' => ['Sugar Level'],
            ],

            [
                'sku' => 'BEV-COF-01',
                'name' => 'Filter Coffee',
                'category' => 'Beverages',
                'description' => 'Freshly brewed filter coffee.',
                'price' => 80.00,
                'cost_price' => 25.00,
                'is_veg' => true,
                'prep_time_minutes' => 5,
                'counter' => 'bar',
                'variants' => [],
                'modifiers' => ['Sugar Level'],
            ],

            [
                'sku' => 'BEV-LAS-01',
                'name' => 'Lassi (Sweet)',
                'category' => 'Beverages',
                'description' => 'Refreshing yogurt-based sweet lassi.',
                'price' => 90.00,
                'cost_price' => 30.00,
                'is_veg' => true,
                'prep_time_minutes' => 3,
                'counter' => 'bar',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'BEV-BEER-01',
                'name' => 'Gorkha Beer (650ml)',
                'category' => 'Beverages',
                'description' => 'Chilled Nepali beer.',
                'price' => 350.00,
                'cost_price' => 200.00,
                'is_veg' => true,
                'prep_time_minutes' => 1,
                'counter' => 'bar',
                'variants' => [],
                'modifiers' => [],
            ],

            // ---------- DESSERTS ----------

            [
                'sku' => 'DES-JJU-01',
                'name' => 'Juju Dhau',
                'category' => 'Desserts',
                'description' => 'Traditional Bhaktapur king curd — sweet and creamy.',
                'price' => 120.00,
                'cost_price' => 40.00,
                'is_veg' => true,
                'prep_time_minutes' => 2,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'DES-GUL-01',
                'name' => 'Gulab Jamun (2 pcs)',
                'category' => 'Desserts',
                'description' => 'Deep-fried milk dumplings in sugar syrup.',
                'price' => 100.00,
                'cost_price' => 35.00,
                'is_veg' => true,
                'prep_time_minutes' => 5,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],

            [
                'sku' => 'DES-ICE-01',
                'name' => 'Vanilla Ice Cream',
                'category' => 'Desserts',
                'description' => 'Creamy vanilla ice cream scoop.',
                'price' => 100.00,
                'cost_price' => 30.00,
                'is_veg' => true,
                'prep_time_minutes' => 1,
                'counter' => 'main',
                'variants' => [],
                'modifiers' => [],
            ],
        ];

        // =====================================================
        // CREATE MENU ITEMS
        // =====================================================

        $createdMenuItems = [];

        $counterMap = [
            'main' => $mainKitchen->id,
            'bar' => $barCounter->id,
        ];

        foreach ($menuItems as $data) {
            $categoryId = $createdCategories[$data['category']]->id;

            $item = MenuItem::updateOrCreate(
                [
                    'branch_id' => $branchId,
                    'sku' => $data['sku'],
                ],
                [
                    'menu_category_id' => $categoryId,
                    'name' => $data['name'],
                    'description' => $data['description'],
                    'price' => $data['price'],
                    'cost_price' => $data['cost_price'],
                    'tax_rate_id' => $taxRateId,
                    'is_veg' => $data['is_veg'],
                    'is_active' => true,
                    'in_stock' => true,
                    'prep_time_minutes' => $data['prep_time_minutes'],
                    'preparation_counter_id' =>
                        $counterMap[$data['counter']] ?? $mainKitchen->id,
                ]
            );

            $createdMenuItems[$data['sku']] = $item;

            // Variants
            foreach ($data['variants'] as $variant) {
                MenuItemVariant::updateOrCreate(
                    [
                        'menu_item_id' => $item->id,
                        'name' => $variant['name'],
                    ],
                    [
                        'price' => $variant['price'],
                        'cost_price' => $variant['cost_price'],
                    ]
                );
            }

            // Attach Modifier Groups
            $modGroupIds = ModifierGroup::whereIn(
                'name',
                $data['modifiers']
            )->pluck('id');

            $item->modifierGroups()->sync($modGroupIds);
        }

        // =====================================================
        // PRICE LISTS - MAIN BRANCH ONLY
        // =====================================================

        $dineInList = PriceList::updateOrCreate(
            [
                'branch_id' => $branchId,
                'name' => 'Dine-in Standard',
            ],
            [
                'type' => 'standard',
                'is_active' => true,
            ]
        );

        $deliveryList = PriceList::updateOrCreate(
            [
                'branch_id' => $branchId,
                'name' => 'Delivery (Pathao/Foodmandu)',
            ],
            [
                'type' => 'standard',
                'is_active' => true,
            ]
        );

        $happyHourList = PriceList::updateOrCreate(
            [
                'branch_id' => $branchId,
                'name' => 'Happy Hour',
            ],
            [
                'type' => 'happy_hour',
                'start_time' => '16:00:00',
                'end_time' => '18:00:00',
                'is_active' => true,
            ]
        );

        foreach ($createdMenuItems as $sku => $menuItem) {

            // Dine-in price
            PriceListItem::updateOrCreate(
                [
                    'price_list_id' => $dineInList->id,
                    'menu_item_id' => $menuItem->id,
                ],
                [
                    'price' => $menuItem->price,
                ]
            );

            // Delivery price - 10% extra
            $deliveryPrice = round($menuItem->price * 1.10, 2);

            PriceListItem::updateOrCreate(
                [
                    'price_list_id' => $deliveryList->id,
                    'menu_item_id' => $menuItem->id,
                ],
                [
                    'price' => $deliveryPrice,
                ]
            );

            // Happy Hour price - 15% discount on beverages
            if (str_starts_with($sku, 'BEV-')) {
                $happyPrice = round($menuItem->price * 0.85, 2);

                PriceListItem::updateOrCreate(
                    [
                        'price_list_id' => $happyHourList->id,
                        'menu_item_id' => $menuItem->id,
                    ],
                    [
                        'price' => $happyPrice,
                    ]
                );
            }
        }

        // =====================================================
        // COMBO MEALS - MAIN BRANCH ONLY
        // =====================================================

        $combos = [
            [
                'name' => 'Momo Snack Combo',
                'combo_price' => 180.00,
                'items' => [
                    'MOMO-BUFF-01' => 1.000,
                    'BEV-COKE-01' => 1.000,
                ],
            ],
            [
                'name' => 'Thakali Combo',
                'combo_price' => 500.00,
                'items' => [
                    'MAIN-THAK-01' => 1.000,
                    'BEV-LAS-01' => 1.000,
                ],
            ],
            [
                'name' => 'Family Momo Combo',
                'combo_price' => 400.00,
                'items' => [
                    'MOMO-CHK-02' => 1.000,
                    'MOMO-VEG-03' => 1.000,
                    'BEV-COKE-01' => 2.000,
                ],
            ],
        ];

        foreach ($combos as $comboData) {

            $sumPrice = 0;

            foreach ($comboData['items'] as $sku => $qty) {
                if (isset($createdMenuItems[$sku])) {
                    $sumPrice += $createdMenuItems[$sku]->price * $qty;
                }
            }

            if ($comboData['combo_price'] >= $sumPrice) {
                $this->command->warn(
                    "Combo '{$comboData['name']}' price ({$comboData['combo_price']}) "
                    . ">= sum ({$sumPrice}). Loss hunasakchha!"
                );
            }

            $combo = ComboMeal::updateOrCreate(
                [
                    'branch_id' => $branchId,
                    'name' => $comboData['name'],
                ],
                [
                    'combo_price' => $comboData['combo_price'],
                    'is_active' => true,
                ]
            );

            foreach ($comboData['items'] as $sku => $qty) {

                if (isset($createdMenuItems[$sku])) {
                    ComboMealItem::updateOrCreate(
                        [
                            'combo_meal_id' => $combo->id,
                            'menu_item_id' => $createdMenuItems[$sku]->id,
                        ],
                        [
                            'quantity' => $qty,
                        ]
                    );
                }
            }
        }

        $itemCount = count($createdMenuItems);

        $this->command->info(
            "Main Branch #{$branchId}: {$itemCount} menu items seeded."
        );
    }
}
