<?php

namespace Database\Seeders;

use App\Models\Master\{
    TaxRate, PaymentMethod, Currency, Unit, NumberSequence, Location
};
use Illuminate\Database\Seeder;

class MasterDataSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedTaxRates();
        $this->seedPaymentMethods();
        $this->seedCurrencies();
        $this->seedUnits();
        $this->seedNumberSequences();
        $this->seedLocations();

        $this->command->info('✅ Master Data Seeded Successfully!');
    }

    private function seedTaxRates(): void
    {
        $taxRates = [
            ['name' => 'VAT 13%',            'rate' => 13.00, 'type' => 'vat',            'is_active' => true],
            ['name' => 'Service Charge 10%', 'rate' => 10.00, 'type' => 'service_charge', 'is_active' => true],
            ['name' => 'No Tax',             'rate' => 0.00,  'type' => 'other',          'is_active' => true],
        ];
        foreach ($taxRates as $tax) {
            TaxRate::updateOrCreate(['name' => $tax['name']], $tax);
        }
    }

    private function seedPaymentMethods(): void
    {
        $methods = [
            ['code' => 'cash',     'name' => 'Cash',        'requires_reference' => false, 'is_active' => true],
            ['code' => 'card',     'name' => 'Card / POS',  'requires_reference' => true,  'is_active' => true],
            ['code' => 'fonepay',  'name' => 'Fonepay',     'requires_reference' => true,  'is_active' => true],
            ['code' => 'nepalpay', 'name' => 'NepalPay',    'requires_reference' => true,  'is_active' => true],
            ['code' => 'esewa',    'name' => 'eSewa',       'requires_reference' => true,  'is_active' => true],
            ['code' => 'khalti',   'name' => 'Khalti',      'requires_reference' => true,  'is_active' => true],
            ['code' => 'qr',       'name' => 'QR Code',     'requires_reference' => true,  'is_active' => true],
        ];
        foreach ($methods as $pm) {
            PaymentMethod::updateOrCreate(['code' => $pm['code']], $pm);
        }
    }

    private function seedCurrencies(): void
    {
        $currencies = [
            ['code' => 'NPR', 'name' => 'Nepalese Rupee', 'symbol' => 'Rs.', 'exchange_rate' => 1.000000,   'is_base' => true],
            ['code' => 'USD', 'name' => 'US Dollar',      'symbol' => '$',   'exchange_rate' => 133.500000, 'is_base' => false],
            ['code' => 'INR', 'name' => 'Indian Rupee',   'symbol' => '₹',   'exchange_rate' => 1.600000,   'is_base' => false],
            ['code' => 'EUR', 'name' => 'Euro',           'symbol' => '€',   'exchange_rate' => 145.000000, 'is_base' => false],
        ];
        foreach ($currencies as $curr) {
            Currency::updateOrCreate(['code' => $curr['code']], $curr);
        }
    }

    private function seedUnits(): void
    {
        $units = [
            ['name' => 'Pieces',     'symbol' => 'pcs', 'is_active' => true],
            ['name' => 'Kilogram',   'symbol' => 'kg',  'is_active' => true],
            ['name' => 'Gram',       'symbol' => 'g',   'is_active' => true],
            ['name' => 'Liter',      'symbol' => 'ltr', 'is_active' => true],
            ['name' => 'Milliliter', 'symbol' => 'ml',  'is_active' => true],
            ['name' => 'Box',        'symbol' => 'box', 'is_active' => true],
            ['name' => 'Packet',     'symbol' => 'pkt', 'is_active' => true],
            ['name' => 'Dozen',      'symbol' => 'doz', 'is_active' => true],
            ['name' => 'Plate',      'symbol' => 'plt', 'is_active' => true],
            ['name' => 'Bottle',     'symbol' => 'btl', 'is_active' => true],
        ];
        foreach ($units as $unit) {
            Unit::updateOrCreate(['name' => $unit['name']], $unit);
        }
    }

    private function seedNumberSequences(): void
    {
        $sequences = [
            ['name' => 'order',          'prefix' => 'ORD-', 'padding' => 5],
            ['name' => 'invoice',        'prefix' => 'INV-', 'padding' => 5],
            ['name' => 'payment',        'prefix' => 'PAY-', 'padding' => 5],
            ['name' => 'refund',         'prefix' => 'REF-', 'padding' => 5],
            ['name' => 'po',             'prefix' => 'PO-',  'padding' => 5],
            ['name' => 'grn',            'prefix' => 'GRN-', 'padding' => 5],
            ['name' => 'kot',            'prefix' => 'KOT-', 'padding' => 5],
            ['name' => 'stock_transfer', 'prefix' => 'ST-',  'padding' => 5],
            ['name' => 'adjustment',     'prefix' => 'ADJ-', 'padding' => 5],
            ['name' => 'expense',        'prefix' => 'EXP-', 'padding' => 5],
            ['name' => 'journal',        'prefix' => 'JE-',  'padding' => 5],
            ['name' => 'inventory_txn',  'prefix' => 'ITX-', 'padding' => 6],
            ['name' => 'campaign',       'prefix' => 'CMP-', 'padding' => 4],
            ['name' => 'reservation',    'prefix' => 'RES-', 'padding' => 5],
        ];
        foreach ($sequences as $seq) {
            NumberSequence::updateOrCreate(
                ['name' => $seq['name']],
                [
                    'prefix'      => $seq['prefix'],
                    'suffix'      => null,
                    'next_number' => 1,
                    'padding'     => $seq['padding'],
                    'is_active'   => true,
                ]
            );
        }
    }

    private function seedLocations(): void
    {
        $locations = [
            ['name' => 'Koshi Province',         'code' => 'P1', 'type' => 'province', 'parent' => null],
            ['name' => 'Madhesh Province',       'code' => 'P2', 'type' => 'province', 'parent' => null],
            ['name' => 'Bagmati Province',       'code' => 'P3', 'type' => 'province', 'parent' => null],
            ['name' => 'Gandaki Province',       'code' => 'P4', 'type' => 'province', 'parent' => null],
            ['name' => 'Lumbini Province',       'code' => 'P5', 'type' => 'province', 'parent' => null],
            ['name' => 'Karnali Province',       'code' => 'P6', 'type' => 'province', 'parent' => null],
            ['name' => 'Sudurpashchim Province', 'code' => 'P7', 'type' => 'province', 'parent' => null],
        ];

        $created = [];
        foreach ($locations as $loc) {
            $created[$loc['code']] = \App\Models\Master\Location::updateOrCreate(
                ['name' => $loc['name'], 'type' => $loc['type']],
                ['code' => $loc['code'], 'parent_id' => null, 'is_active' => true]
            );
        }

        $districts = [
            ['name' => 'Kathmandu', 'code' => 'KTM', 'province' => 'P3'],
            ['name' => 'Lalitpur',  'code' => 'LTP', 'province' => 'P3'],
            ['name' => 'Bhaktapur', 'code' => 'BKT', 'province' => 'P3'],
            ['name' => 'Pokhara',   'code' => 'PKR', 'province' => 'P4'],
            ['name' => 'Chitwan',   'code' => 'CTN', 'province' => 'P3'],
            ['name' => 'Morang',    'code' => 'MRG', 'province' => 'P1'],
        ];
        foreach ($districts as $d) {
            $created[$d['code']] = \App\Models\Master\Location::updateOrCreate(
                ['name' => $d['name'], 'type' => 'district'],
                [
                    'code'      => $d['code'],
                    'parent_id' => $created[$d['province']]->id,
                    'is_active' => true,
                ]
            );
        }

        $municipalities = [
            ['name' => 'Kathmandu Metropolitan',  'code' => 'KMC',  'district' => 'KTM'],
            ['name' => 'Lalitpur Metropolitan',   'code' => 'LMC',  'district' => 'LTP'],
            ['name' => 'Bhaktapur Municipality',  'code' => 'BMC',  'district' => 'BKT'],
            ['name' => 'Pokhara Metropolitan',    'code' => 'PMC',  'district' => 'PKR'],
            ['name' => 'Bharatpur Metropolitan',  'code' => 'BRMC', 'district' => 'CTN'],
            ['name' => 'Biratnagar Metropolitan', 'code' => 'BRTM', 'district' => 'MRG'],
        ];
        foreach ($municipalities as $m) {
            \App\Models\Master\Location::updateOrCreate(
                ['name' => $m['name'], 'type' => 'municipality'],
                [
                    'code'      => $m['code'],
                    'parent_id' => $created[$m['district']]->id,
                    'is_active' => true,
                ]
            );
        }
    }
}