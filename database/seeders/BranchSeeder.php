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
                'name' => 'Main Branch (Head Office)',
                'type' => 'branch',
                'parent_id' => null,
                'phone' => '01-4422334',
                'email' => 'main@restaurant.com.np',
                'address' => 'New Road, Kathmandu',
                'location_id' => null,
                'pan_vat_no' => '301234567',
                'service_charge_percent' => 10.00,
                'vat_percent' => 13.00,
                'status' => 'active',
                'receipt_footer' => 'Thank you! Visit again.',
                'printer_ip' => '192.168.1.100',
            ]
        );

     
        $outlets = [
            [
                'code' => 'THM-01',
                'name' => 'Thamel Outlet',
                'phone' => '01-4556677',
                'email' => 'thamel@restaurant.com.np',
                'address' => 'Thamel, Kathmandu',
                'pan_vat_no' => '301234568',
                'printer_ip' => '192.168.1.101',
            ],
            [
                'code' => 'PKR-01',
                'name' => 'Pokhara Outlet',
                'phone' => '061-455667',
                'email' => 'pokhara@restaurant.com.np',
                'address' => 'Lakeside, Pokhara',
                'pan_vat_no' => '301234569',
                'printer_ip' => '061.000.001',
            ],
            [
                'code' => 'BKT-01',
                'name' => 'Bhaktapur Outlet',
                'phone' => '01-6612345',
                'email' => 'bhaktapur@restaurant.com.np',
                'address' => 'Bhaktapur',
                'pan_vat_no' => '301234570',
                'printer_ip' => '192.168.1.103',
            ],
        ];

        foreach ($outlets as $outlet) {
            Branch::updateOrCreate(
                ['code' => $outlet['code']],
                [
                    'name' => $outlet['name'],
                    'type' => 'outlet',
                    'parent_id' => $mainBranch->id,
                    'phone' => $outlet['phone'],
                    'email' => $outlet['email'],
                    'address' => $outlet['address'],
                    'location_id' => null,
                    'pan_vat_no' => $outlet['pan_vat_no'],
                    'service_charge_percent' => 10.00,
                    'vat_percent' => 13.00,
                    'status' => 'active',
                    'receipt_footer' => 'Namaste! Have a great day.',
                    'printer_ip' => $outlet['printer_ip'],
                ]
            );
        }

        $this->command->info('Main Branch and all outlets seeded successfully!');
    }
}
