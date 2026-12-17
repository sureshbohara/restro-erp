<?php

namespace Database\Seeders;

use App\Models\Auth\Permission;
use App\Models\Auth\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Roles seeding suru bhayo...");

        $totalPermissions = Permission::count();

        if ($totalPermissions === 0) {
            $this->command->error('❌ Kunai Permission bhetena! Kripaya pahila PermissionSeeder run garnuhos.');
            $this->command->warn('   Command: php artisan db:seed --class=PermissionSeeder');
            return;
        }

        $this->command->info("   Total permissions available: {$totalPermissions}");

        $roles = [
            [
                'role_name'      => 'Super Admin',
                'role_code'      => 'super_admin',
                'description'    => 'Full system access — all branches, all modules.',
                'is_system_role' => true,
                'modules'        => ['*'],
            ],
            [
                'role_name'      => 'Admin',
                'role_code'      => 'admin',
                'description'    => 'System administrator with full access except super-admin settings.',
                'is_system_role' => true,
                'modules'        => ['*'],
            ],
            [
                'role_name'      => 'Branch Manager',
                'role_code'      => 'branch_manager',
                'description'    => 'Manages a single branch: staff, orders, inventory, billing, reports.',
                'is_system_role' => true,
                'modules'        => [
                    'dashboard', 'pos', 'orders', 'kitchen', 'tables', 'menu',
                    'inventory', 'purchases', 'customers', 'staff',
                    'billing', 'discount', 'reports', 'accounting',
                ],
            ],
            [
                'role_name'      => 'Cashier',
                'role_code'      => 'cashier',
                'description'    => 'Handles POS, orders, billing, and basic customer service.',
                'is_system_role' => false,
                'modules'        => [
                    'dashboard', 'pos', 'orders', 'tables', 'customers', 'billing', 'discount',
                ],
            ],
            [
                'role_name'      => 'Waiter',
                'role_code'      => 'waiter',
                'description'    => 'Takes orders, manages tables, serves customers.',
                'is_system_role' => false,
                'modules'        => [
                    'pos', 'orders', 'tables', 'customers', 'kitchen',
                ],
            ],
            [
                'role_name'      => 'Kitchen Staff',
                'role_code'      => 'kitchen_staff',
                'description'    => 'Kitchen display system access — preparing orders.',
                'is_system_role' => false,
                'modules'        => ['kitchen', 'orders', 'menu'],
            ],
            [
                'role_name'      => 'Chef',
                'role_code'      => 'chef',
                'description'    => 'Senior kitchen role — recipe and menu management.',
                'is_system_role' => false,
                'modules'        => ['kitchen', 'orders', 'menu', 'recipes', 'inventory'],
            ],
            [
                'role_name'      => 'Accountant',
                'role_code'      => 'accountant',
                'description'    => 'Handles financial records, journal entries, expenses, reports.',
                'is_system_role' => false,
                'modules'        => ['dashboard', 'accounting', 'billing', 'reports', 'purchases'],
            ],
            [
                'role_name'      => 'Store Manager',
                'role_code'      => 'store_manager',
                'description'    => 'Manages inventory, stock, and purchases.',
                'is_system_role' => false,
                'modules'        => ['dashboard', 'inventory', 'purchases', 'reports'],
            ],
            [
                'role_name'      => 'Delivery Rider',
                'role_code'      => 'delivery_rider',
                'description'    => 'Handles delivery assignments.',
                'is_system_role' => false,
                'modules'        => ['delivery', 'orders'],
            ],
        ];

        $createdCount = 0;
        $warnings     = [];

        foreach ($roles as $data) {
            $role = Role::firstOrCreate(
                ['role_code' => $data['role_code']],
                [
                    'role_name'      => $data['role_name'],
                    'description'    => $data['description'],
                    'is_system_role' => $data['is_system_role'],
                    'is_active'      => true,
                ]
            );

            $role->fill([
                'role_name'   => $data['role_name'],
                'description' => $data['description'],
            ])->save();

            if ($data['modules'] === ['*']) {
                $permissionIds = Permission::pluck('id')->toArray();
            } else {
                $permissionIds = Permission::whereIn('module', $data['modules'])
                    ->pluck('id')
                    ->toArray();

                if (empty($permissionIds)) {
                    $warnings[] = "Role '{$data['role_code']}' — kunai permission bhetena module(s): "
                        . implode(', ', $data['modules']);
                }
            }


            $role->permissions()->sync($permissionIds);

            $createdCount++;

            $this->command->line(
                "   ✓ {$data['role_name']} ({$data['role_code']}) — "
                . count($permissionIds) . " permissions"
            );
        }

        if (!empty($warnings)) {
            $this->command->warn('');
            $this->command->warn('⚠️  Warnings:');
            foreach ($warnings as $w) {
                $this->command->warn("   - {$w}");
            }
        }

        $this->command->info('');
        $this->command->info("✅ Roles seeded! Total: {$createdCount}");

        $this->command->table(
            ['Role', 'Code', 'Permissions', 'System'],
            Role::withCount('permissions')
                ->orderBy('id')
                ->get()
                ->map(fn ($r) => [
                    $r->role_name,
                    $r->role_code,
                    $r->permissions_count,
                    $r->is_system_role ? '✓' : '',
                ])
                ->toArray()
        );
    }
}