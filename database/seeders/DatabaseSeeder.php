<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->command->info("🚀 Enterprise POS/ERP Database Seeding suru bhayo...");

        $this->call([

            // ==========================================
            // 1. CORE SETUP
            // ==========================================
            MasterDataSeeder::class,  // Tax, Currency, Locations, Units, Payment Methods
            BranchSeeder::class,      // Branches & Branch Settings
            SettingsSeeder::class,

            // ==========================================
            // 2. AUTHENTICATION & RBAC
            // ==========================================
            PermissionSeeder::class,
            RoleSeeder::class,

            // ==========================================
            // 3. USERS & STAFF
            // ==========================================
            UserSeeder::class,        // Users, Super Admin, Manager & Staff links
            StaffSeeder::class,       // Additional Staff, Shifts, Attendance, Payroll

            // ==========================================
            // 4. CUSTOMERS & TABLE MANAGEMENT
            // ==========================================
            CustomerSeeder::class,    // Customers, Membership, Wallet, Loyalty
            TableSeeder::class,       // Floors, Sections, Tables, Reservations

            // ==========================================
            // 5. MENU & INVENTORY
            // ==========================================
            MenuSeeder::class,       // Categories, Menu Items, Modifiers, Combos
            InventorySeeder::class,  // Stores, Raw Materials, Batches
            RecipeSeeder::class,     // Recipes, Ingredients, Sub-Recipes

            // ==========================================
            // 6. PROCUREMENT
            // ==========================================
            PurchaseSeeder::class,   // Suppliers, Purchase Orders, GRN

            // ==========================================
            // 7. SALES & KITCHEN OPERATIONS
            // ==========================================
            OrderSeeder::class,      // Sales Orders
            KitchenSeeder::class,    // KOTs
            DeliverySeeder::class,   // Delivery Zones, Riders, Deliveries

            // ==========================================
            // 8. BILLING & ACCOUNTING
            // ==========================================
            BillingSeeder::class,    // Invoices, Payments, Cash Drawer
            AccountingSeeder::class, // Accounts, Journals, Expenses

            // ==========================================
            // 9. MARKETING & ONLINE ORDERS
            // ==========================================
            MarketingSeeder::class,
            OnlineOrderSeeder::class,

            // ==========================================
            // 10. SECURITY & AUDIT
            // ==========================================
            SecuritySeeder::class,

        ]);

        $this->command->info("🎉 All 21 Seeders successfully completed!");
    }
}
