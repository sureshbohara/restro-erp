<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use Illuminate\Database\Seeder;

class BranchSeeder extends Seeder
{
    public function run(): void
    {
        $mainBranch = Branch::updateOrCreate(
            ['code' => 'MAIN'],
            [
                'name'                   => 'Main Branch (Head Office)',
                'type'                   => 'branch',
                'parent_id'              => null,
                'phone'                  => '01-4422334',
                'email'                  => 'main@restaurant.com.np',
                'address'                => 'New Road, Kathmandu',
                'location_id'            => null, 
                'pan_vat_no'             => '301234567',
                'service_charge_percent' => 10.00,
                'vat_percent'            => 13.00,
                'status'                 => 'active',
                'receipt_footer'         => 'Thank you! Visit again.', 
                'printer_ip'             => '192.168.1.100',           
            ]
        );

        Branch::updateOrCreate(
            ['code' => 'THM-01'],
            [
                'name'                   => 'Thamel Outlet',
                'type'                   => 'outlet',
                'parent_id'              => $mainBranch->id, 
                'phone'                  => '01-4556677',
                'email'                  => 'thamel@restaurant.com.np',
                'address'                => 'Thamel, Kathmandu',
                'location_id'            => null,
                'pan_vat_no'             => '301234568',
                'service_charge_percent' => 10.00,
                'vat_percent'            => 13.00,
                'status'                 => 'active',
                'receipt_footer'         => 'Namaste! Have a great day.', 
                'printer_ip'             => '192.168.1.101',              
            ]
        );

        $this->command->info("✅ Branches Successfully Seeded!");
    }
}