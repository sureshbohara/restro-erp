<?php

namespace Database\Seeders;

use App\Models\Auth\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Permissions seeding suru bhayo...");


        $modules = [
            // ── Core & System ──
            'dashboard', 'settings', 'users', 'roles', 'permissions', 
            'audit_logs', 'login_history', 'notifications', 'devices',

            // ── Master Data ──
            'tax_rates', 'payment_methods', 'currencies', 'units', 
            'locations', 'number_sequences',

            // ── Organization & HR ──
            'branches', 'staff', 'shifts', 'attendances', 'payrolls', 'tips',

            // ── CRM ──
            'customers', 'membership_tiers', 'loyalty_points', 
            'wallet_transactions', 'customer_feedbacks',

            // ── Tables & Reservations ──
            'floors', 'sections', 'tables', 'reservations', 'table_assignments',

            // ── Menu Management ──
            'menu_categories', 'menu_items', 'menu_variants', 
            'modifier_groups', 'modifiers', 'price_lists', 'combo_meals',

            // ── Inventory ──
            'stores', 'inventory_items', 'inventory_batches', 
            'stock_transfers', 'stock_adjustments', 'wastages',

            // ── Recipe & Costing ──
            'recipes', 'recipe_ingredients', 'sub_recipes', 'recipe_variations',

            // ── Purchase & Suppliers ──
            'suppliers', 'purchase_orders', 'goods_receive_notes',

            // ── POS & Orders ──
            'pos', 'orders', 'order_items', 'order_transfers',

            // ── Kitchen (KDS) ──
            'preparation_counters', 'kitchen_orders', 'kitchen_display',

            // ── Delivery & Online ──
            'delivery_zones', 'riders', 'deliveries', 
            'online_orders', 'qr_orders', 'scheduled_orders',

            // ── Billing & Accounting ──
            'invoices', 'payments', 'refunds', 'cash_drawer_sessions', 
            'journal_entries', 'expenses', 'expense_categories', 'financial_periods',

            // ── Discounts & Promotions ──
            'discounts', 'coupons', 'coupon_redemptions', 'discount_approvals',

            // ── Reports ──
            'sales_reports', 'inventory_reports', 'financial_reports', 
            'staff_reports', 'kitchen_reports', 'delivery_reports',
        ];

        // Standard actions for all modules
        $actions = ['view', 'create', 'edit', 'delete', 'export', 'approve'];

        $count = 0;
        foreach ($modules as $module) {
            foreach ($actions as $action) {
                Permission::firstOrCreate(
                    ['permission_code' => $action . '_' . $module],
                    [
                        'module' => $module,
                        'permission_name' => ucfirst($action) . ' ' . ucwords(str_replace('_', ' ', $module)),
                        'action' => $action,
                    ]
                );
                $count++;
            }
        }


        $customPermissions = [
            ['module' => 'orders', 'permission_name' => 'Void Order Items', 'permission_code' => 'void_order_items', 'action' => 'void'],
            ['module' => 'orders', 'permission_name' => 'Hold and Resume Orders', 'permission_code' => 'hold_resume_orders', 'action' => 'manage'],
            ['module' => 'kitchen_orders', 'permission_name' => 'Update KOT Priority', 'permission_code' => 'update_kot_priority', 'action' => 'manage'],
            ['module' => 'cash_drawer_sessions', 'permission_name' => 'Close Cash Drawer', 'permission_code' => 'close_cash_drawer', 'action' => 'manage'],
            ['module' => 'financial_periods', 'permission_name' => 'Close Financial Period', 'permission_code' => 'close_financial_period', 'action' => 'manage'],
            ['module' => 'system', 'permission_name' => 'Manage All System Settings', 'permission_code' => 'manage_system', 'action' => 'manage'],
        ];

        foreach ($customPermissions as $perm) {
            Permission::firstOrCreate(
                ['permission_code' => $perm['permission_code']],
                $perm
            );
            $count++;
        }

        $this->command->info("✅ Permissions seeded successfully! Total: {$count} permissions created.");
    }
}