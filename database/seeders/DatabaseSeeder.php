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
            // --- 1. CORE SETUP ---
            SettingsSeeder::class,
            MasterDataSeeder::class,   // Tax, Currency, Locations, Units, Settings, Payment Methods
            BranchSeeder::class,       // Branches & Settings
            
            // --- 2. AUTH & RBAC ---
            PermissionSeeder::class,   // Permissions
            RoleSeeder::class,         // Roles
            
            // --- 3. PEOPLE ---
            StaffSeeder::class,        // Staff, Shifts, Attendance, Payroll
            UserSeeder::class,         // Users (Links to Staff & Roles)
            
            // --- 4. OPERATIONS ---
            CustomerSeeder::class,     // Customers, Membership, Wallet, Loyalty
            TableSeeder::class,        // Floors, Sections, Tables, Reservations
            
            // --- 5. PRODUCT & COSTING ---
            MenuSeeder::class,         // Menu Items, Categories, Modifiers, Combos
            InventorySeeder::class,    // Stores, Raw Material Items, Batches
            RecipeSeeder::class,       // Recipes, Ingredients, Sub-Recipes
            
            // --- 6. SUPPLY CHAIN ---
            PurchaseSeeder::class,     // Suppliers, Purchase Orders, GRN
            
            // --- 7. FRONT OF HOUSE ---
            OrderSeeder::class,        // Sales Orders
            KitchenSeeder::class,      // KOTs
            DeliverySeeder::class,     // Delivery Zones, Riders
            
            // --- 8. FINANCE & PROMOTIONS ---
            BillingSeeder::class,      // Invoices, Payments, Cash Drawer
            AccountingSeeder::class,   // Chart of Accounts, Journals, Expenses
            
            // --- 9. ADVANCED MODULES ---
            MarketingSeeder::class,    // Campaigns, SMS/Email Logs
            OnlineOrderSeeder::class,  // QR, Online, Scheduled Orders
            SecuritySeeder::class,     // Devices, Activity Logs, Audit Trails
        ]);

        $this->command->info("🎉 Sabai 21 Seeders Safalta purvak Run bhayo!");
    }
}