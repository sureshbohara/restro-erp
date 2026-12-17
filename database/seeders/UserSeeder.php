<?php

namespace Database\Seeders;

use App\Models\Auth\Role;
use App\Models\Auth\User;
use App\Models\Auth\UserRole;
use App\Models\Branch\Branch;
use App\Models\Staff\Staff;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Users & Roles seeding suru bhayo...");


        $mainBranch = Branch::where('code', 'MAIN')->first();

        if (!$mainBranch) {
            $this->command->error('❌ Main Branch (code: MAIN) bulunna! Kripaya pahila BranchSeeder run garnuhos.');
            return;
        }

        $this->command->info("✅ Main Branch found: {$mainBranch->name} (ID: {$mainBranch->id})");

        // ─── Roles ───
        $superAdminRole = Role::firstOrCreate(
            ['role_code' => 'super_admin'],
            [
                'role_name' => 'Super Administrator',
                'description' => 'Full system access',
                'is_system_role' => true,
                'is_active' => true,
            ]
        );

        $managerRole = Role::firstOrCreate(
            ['role_code' => 'branch_manager'],
            [
                'role_name' => 'Branch Manager',
                'description' => 'Manages a specific branch',
                'is_system_role' => true,
                'is_active' => true,
            ]
        );

   
        $superAdminUser = User::firstOrCreate(
            ['email' => 'superadmin@pos.com'],
            [
                'name' => 'Super Administrator',
                'username' => 'superadmin',
                'password' => Hash::make('password123'),
                'is_active' => true,
                'is_locked' => false,
                'email_verified_at' => now(),
            ]
        );


        $superAdminStaff = Staff::firstOrCreate(
            ['user_id' => $superAdminUser->id],
            [
                'branch_id' => $mainBranch->id, 
                'employee_code' => 'EMP-SUPER-001',
                'name' => 'Super Administrator',
                'email' => 'superadmin@pos.com',
                'designation' => 'super_admin',
                'joining_date' => now()->toDateString(),
                'status' => 'active',
            ]
        );

        UserRole::firstOrCreate(
            [
                'user_id' => $superAdminUser->id,
                'role_id' => $superAdminRole->id,
                'branch_id' => null, 
            ],
            [
                'assigned_by' => $superAdminUser->id,
                'assigned_at' => now(),
            ]
        );


        $managerUser = User::firstOrCreate(
            ['email' => 'manager@pos.com'],
            [
                'name' => 'Branch Manager',
                'username' => 'manager',
                'password' => Hash::make('password123'),
                'is_active' => true,
                'is_locked' => false,
                'email_verified_at' => now(),
            ]
        );

 
        $managerStaff = Staff::firstOrCreate(
            ['user_id' => $managerUser->id],
            [
                'branch_id' => $mainBranch->id, 
                'employee_code' => 'EMP-MGR-001',
                'name' => 'Branch Manager',
                'email' => 'manager@pos.com',
                'phone' => '9800000001',
                'designation' => 'manager',
                'joining_date' => now()->toDateString(),
                'status' => 'active',
            ]
        );

        UserRole::firstOrCreate(
            [
                'user_id' => $managerUser->id,
                'role_id' => $managerRole->id,
                'branch_id' => $mainBranch->id,
            ],
            [
                'assigned_by' => $superAdminUser->id,
                'assigned_at' => now(),
            ]
        );

        $this->command->info("✅ Users, Staff, aur Roles successfully seeded!");
        $this->command->info("💡 Default Login: superadmin@pos.com / password123");
        $this->command->info("📍 Super Admin Branch: {$mainBranch->name} (ID: {$mainBranch->id})");
    }
}