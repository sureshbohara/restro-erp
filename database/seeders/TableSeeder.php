<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\CRM\Customer;
use App\Models\Staff\Staff;
use App\Models\Table\Floor;
use App\Models\Table\Section;
use App\Models\Table\Table;
use App\Models\Table\Reservation;
use App\Models\Table\TableAssignment;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class TableSeeder extends Seeder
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

        $this->command->info("✅ Floor, Section, Table, Reservation ra Table Assignment Successfully Seeded!");
    }

    private function seedForBranch(Branch $branch): void
    {
        $branchId = $branch->id;

        // ---------------------------------------------------------
        // 1. FLOORS (तलाहरू)
        // ---------------------------------------------------------
        $floorsData = [
            ['name' => 'Basement / Lounge', 'sort_order' => 0],
            ['name' => 'Ground Floor',      'sort_order' => 1],
            ['name' => 'First Floor',       'sort_order' => 2],
            ['name' => 'Second Floor',      'sort_order' => 3],
            ['name' => 'Rooftop / Terrace', 'sort_order' => 4],
            ['name' => 'Private VIP Room',  'sort_order' => 5],
        ];

        $createdFloors = [];
        foreach ($floorsData as $data) {
            $floor = Floor::updateOrCreate(
                ['branch_id' => $branchId, 'name' => $data['name']],
                ['sort_order' => $data['sort_order'], 'is_active' => true]
            );
            $createdFloors[$data['name']] = $floor;
        }

        // ---------------------------------------------------------
        // 2. SECTIONS (भागहरू)
        // ---------------------------------------------------------
        $sectionsData = [
            // Basement
            ['floor_name' => 'Basement / Lounge', 'name' => 'Sports Bar'],
            ['floor_name' => 'Basement / Lounge', 'name' => 'Hookah Lounge'],
            
            // Ground Floor
            ['floor_name' => 'Ground Floor',      'name' => 'AC Hall'],
            ['floor_name' => 'Ground Floor',      'name' => 'Non-AC Hall'],
            ['floor_name' => 'Ground Floor',      'name' => 'Main Bar Area'],
            ['floor_name' => 'Ground Floor',      'name' => 'Kids Play Zone'],
            
            // First Floor
            ['floor_name' => 'First Floor',       'name' => 'Family Section'],
            ['floor_name' => 'First Floor',       'name' => 'Private Dining'],
            ['floor_name' => 'First Floor',       'name' => 'Business Lounge'],
            
            // Second Floor
            ['floor_name' => 'Second Floor',      'name' => 'Rooftop Lounge'],
            ['floor_name' => 'Second Floor',      'name' => 'Sky Bar'],
            
            // Rooftop / Terrace
            ['floor_name' => 'Rooftop / Terrace', 'name' => 'Garden Area'],
            ['floor_name' => 'Rooftop / Terrace', 'name' => 'Open Air Dining'],
            
            // Private VIP Room
            ['floor_name' => 'Private VIP Room',  'name' => 'Main VIP'],
            ['floor_name' => 'Private VIP Room',  'name' => 'Executive Suite'],
        ];

        $createdSections = [];
        foreach ($sectionsData as $data) {
            if (isset($createdFloors[$data['floor_name']])) {
                $section = Section::updateOrCreate(
                    ['floor_id' => $createdFloors[$data['floor_name']]->id, 'name' => $data['name']]
                );
                $createdSections[$data['floor_name']][$data['name']] = $section;
            }
        }

        // ---------------------------------------------------------
        // 3. TABLES (मेजहरू)
        // ---------------------------------------------------------
        $tablesData = [
            // Basement - Sports Bar
            ['floor' => 'Basement / Lounge', 'section' => 'Sports Bar', 'name' => 'B-01', 'code' => 'B-SB-01', 'capacity' => 6],
            ['floor' => 'Basement / Lounge', 'section' => 'Sports Bar', 'name' => 'B-02', 'code' => 'B-SB-02', 'capacity' => 8],
            
            // Ground Floor - AC Hall
            ['floor' => 'Ground Floor', 'section' => 'AC Hall', 'name' => 'T-01', 'code' => 'G-AC-01', 'capacity' => 4],
            ['floor' => 'Ground Floor', 'section' => 'AC Hall', 'name' => 'T-02', 'code' => 'G-AC-02', 'capacity' => 6],
            ['floor' => 'Ground Floor', 'section' => 'AC Hall', 'name' => 'T-03', 'code' => 'G-AC-03', 'capacity' => 4],
            
            // Ground Floor - Non-AC Hall
            ['floor' => 'Ground Floor', 'section' => 'Non-AC Hall', 'name' => 'T-04', 'code' => 'G-NAC-01', 'capacity' => 4],
            ['floor' => 'Ground Floor', 'section' => 'Non-AC Hall', 'name' => 'T-05', 'code' => 'G-NAC-02', 'capacity' => 8],
            
            // Ground Floor - Main Bar Area
            ['floor' => 'Ground Floor', 'section' => 'Main Bar Area', 'name' => 'BAR-01', 'code' => 'G-BAR-01', 'capacity' => 2],
            ['floor' => 'Ground Floor', 'section' => 'Main Bar Area', 'name' => 'BAR-02', 'code' => 'G-BAR-02', 'capacity' => 2],
            
            // First Floor - Family Section
            ['floor' => 'First Floor', 'section' => 'Family Section', 'name' => 'F-01', 'code' => 'F-FAM-01', 'capacity' => 8],
            ['floor' => 'First Floor', 'section' => 'Family Section', 'name' => 'F-02', 'code' => 'F-FAM-02', 'capacity' => 6],
            
            // First Floor - Private Dining
            ['floor' => 'First Floor', 'section' => 'Private Dining', 'name' => 'PD-01', 'code' => 'F-PD-01', 'capacity' => 10],
            
            // Second Floor - Rooftop Lounge
            ['floor' => 'Second Floor', 'section' => 'Rooftop Lounge', 'name' => 'S-01', 'code' => 'S-RL-01', 'capacity' => 4],
            
            // Rooftop / Terrace - Garden Area
            ['floor' => 'Rooftop / Terrace', 'section' => 'Garden Area', 'name' => 'R-01', 'code' => 'R-GD-01', 'capacity' => 8],
            ['floor' => 'Rooftop / Terrace', 'section' => 'Garden Area', 'name' => 'R-02', 'code' => 'R-GD-02', 'capacity' => 4],
            
            // Private VIP Room - Main VIP
            ['floor' => 'Private VIP Room', 'section' => 'Main VIP', 'name' => 'VIP-01', 'code' => 'P-VIP-01', 'capacity' => 12],
            
            // Virtual Tables (Takeaway / Delivery)
            ['floor' => 'Ground Floor', 'section' => null, 'name' => 'Takeaway Counter', 'code' => 'VIRTUAL-TW', 'capacity' => 1, 'is_virtual' => true],
            ['floor' => 'Ground Floor', 'section' => null, 'name' => 'Delivery Counter', 'code' => 'VIRTUAL-DL', 'capacity' => 1, 'is_virtual' => true],
        ];

        $createdTables = [];
        foreach ($tablesData as $data) {
            $floorId   = $createdFloors[$data['floor']]->id ?? null;
            $sectionId = isset($createdSections[$data['floor']][$data['section']]) 
                         ? $createdSections[$data['floor']][$data['section']]->id 
                         : null;

            $table = Table::updateOrCreate(
                ['branch_id' => $branchId, 'code' => $data['code']],
                [
                    'floor_id'   => $floorId,
                    'section_id' => $sectionId,
                    'name'       => $data['name'],
                    'capacity'   => $data['capacity'] ?? 4,
                    'is_virtual' => $data['is_virtual'] ?? false,
                    'status'     => 'available',
                    'qr_code'    => 'QR-' . strtoupper(preg_replace('/[^A-Z0-9]/', '', $data['code'])),
                ]
            );

            $createdTables[$data['name']] = $table;
        }

        // ---------------------------------------------------------
        // 4. RESERVATIONS (Sample for tomorrow)
        // ---------------------------------------------------------
        $customer = Customer::where('is_active', true)->inRandomOrder()->first();
        $tomorrow = Carbon::tomorrow();

        if ($customer && isset($createdTables['F-01'])) {
            Reservation::updateOrCreate(
                [
                    'branch_id'        => $branchId,
                    'table_id'         => $createdTables['F-01']->id,
                    'reservation_date' => $tomorrow->toDateString(),
                    'reservation_time' => '19:00:00',
                ],
                [
                    'customer_id'   => $customer->id,
                    'customer_name' => $customer->name,
                    'phone'         => $customer->phone,
                    'guests'        => 6,
                    'status'        => 'confirmed',
                    'notes'         => 'Family birthday celebration, please arrange a cake.',
                ]
            );
        }

        // ---------------------------------------------------------
        // 5. TABLE ASSIGNMENTS (Waiter assignment for today)
        // ---------------------------------------------------------
        $waiter = Staff::where('branch_id', $branchId)
            ->whereRaw('LOWER(designation) = ?', ['waiter'])
            ->where('status', 'active')
            ->first();

        if ($waiter && isset($createdTables['T-01'])) {
            TableAssignment::updateOrCreate(
                [
                    'table_id'      => $createdTables['T-01']->id,
                    'assigned_date' => Carbon::today()->toDateString(),
                ],
                [
                    'staff_id' => $waiter->id,
                ]
            );
        }
    }
}