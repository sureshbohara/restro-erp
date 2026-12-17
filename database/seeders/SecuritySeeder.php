<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\Auth\User;
use App\Models\Security\Device;
use App\Models\Security\AuditTrail; 
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class SecuritySeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Security Devices ra Audit Trails seeding suru bhayo...");

        $branch = Branch::first();
        $user = User::first();

        if (!$branch || !$user) {
            $this->command->error("⚠️ Branch wa User found bhayena. Pehile AuthSeeder ra BranchSeeder run garnuhos.");
            return;
        }

 
        $devices = [
            ['name' => 'Main Counter POS 1', 'type' => 'pos', 'device_id' => 'POS-MAIN-01'],
            ['name' => 'Kitchen Display Screen', 'type' => 'kds', 'device_id' => 'KDS-KITCHEN-01'],
            ['name' => 'Epson Receipt Printer', 'type' => 'printer', 'device_id' => 'PRT-BILL-01'],
            ['name' => 'Manager Tablet', 'type' => 'tablet', 'device_id' => 'TAB-MGR-01'],
        ];

        foreach ($devices as $dev) {
            Device::updateOrCreate(
                ['device_id' => $dev['device_id']],
                [
                    'branch_id' => $branch->id,
                    'name' => $dev['name'],
                    'type' => $dev['type'],
                    'last_seen_at' => Carbon::now()->subMinutes(rand(1, 60)),
                    'is_active' => true,
                ]
            );
        }


        $auditData = [
            [
                'event' => 'created',
                'auditable_type' => 'App\Models\Auth\User',
                'auditable_id' => $user->id,
                'old_values' => [],
                'new_values' => ['name' => $user->name, 'email' => $user->email],
                'url' => '/users',
            ],
            [
                'event' => 'updated',
                'auditable_type' => 'App\Models\Branch\BranchSetting',
                'auditable_id' => 1,
                'old_values' => ['vat_rate' => '13'],
                'new_values' => ['vat_rate' => '13'], 
                'url' => '/settings/vat',
            ],
            [
                'event' => 'deleted',
                'auditable_type' => 'App\Models\Menu\MenuItem',
                'auditable_id' => 99,
                'old_values' => ['name' => 'Test Item'],
                'new_values' => [],
                'url' => '/menu/items/99',
            ],
        ];

        foreach ($auditData as $index => $data) {
            AuditTrail::create([
                'user_id' => $user->id,
                'event' => $data['event'],
                'auditable_type' => $data['auditable_type'],
                'auditable_id' => $data['auditable_id'],
                'old_values' => $data['old_values'],
                'new_values' => $data['new_values'],
                'url' => $data['url'],
                'ip_address' => '192.168.1.' . rand(10, 50),
                'created_at' => Carbon::now()->subMinutes(($index + 1) * 15),
            ]);
        }

        $this->command->info("✅ Devices ra Audit Trails Successfully Seeded!");
    }
}