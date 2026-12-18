<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\CRM\Customer;
use App\Models\CRM\MembershipTier;
use App\Models\CRM\LoyaltyPoint;
use App\Models\CRM\WalletTransaction;
use App\Models\CRM\CustomerFeedback;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class CustomerSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Customer, Membership, Loyalty seeding started...');

        /*
        |--------------------------------------------------------------------------
        | 1. Get Main Branch
        |--------------------------------------------------------------------------
        */

        $mainBranch = Branch::where('code', 'MAIN')->first();

        if (!$mainBranch) {
            $this->command->error(
                'Main Branch not found! Please run BranchSeeder first.'
            );

            return;
        }

        $branchId = $mainBranch->id;

        /*
        |--------------------------------------------------------------------------
        | 2. Membership Tiers
        |--------------------------------------------------------------------------
        | Membership tiers are global master data.
        | No branch_id exists in membership_tiers table.
        |--------------------------------------------------------------------------
        */

        $tiers = [
            [
                'name' => 'Silver',
                'min_spend' => 0.00,
                'discount_percent' => 0.00,
                'points_multiplier' => 1.00,
                'is_active' => true,
            ],
            [
                'name' => 'Gold',
                'min_spend' => 15000.00,
                'discount_percent' => 5.00,
                'points_multiplier' => 1.50,
                'is_active' => true,
            ],
            [
                'name' => 'Platinum',
                'min_spend' => 50000.00,
                'discount_percent' => 10.00,
                'points_multiplier' => 2.00,
                'is_active' => true,
            ],
            [
                'name' => 'Diamond',
                'min_spend' => 200000.00,
                'discount_percent' => 15.00,
                'points_multiplier' => 3.00,
                'is_active' => true,
            ],
        ];

        $tierMap = [];

        foreach ($tiers as $tierData) {
            $tierMap[$tierData['name']] = MembershipTier::updateOrCreate(
                [
                    'name' => $tierData['name'],
                ],
                $tierData
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 3. Customers
        |--------------------------------------------------------------------------
        */

        $customersData = $this->getCustomerList();

        $createdCustomers = [];

        foreach ($customersData as $index => $data) {

            $tierName = $this->determineTier(
                (float) $data['total_spent'],
                $tiers
            );

            $tier = $tierMap[$tierName];

            $code = 'CUST-' . str_pad(
                $index + 1,
                5,
                '0',
                STR_PAD_LEFT
            );

            $customer = Customer::updateOrCreate(
                [
                    'phone' => $data['phone'],
                ],
                [
                    'branch_id' => $branchId,
                    'code' => $code,
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'dob' => $data['dob'],
                    'anniversary' => $data['anniversary'] ?? null,
                    'address' => $data['address'],
                    'gender' => $data['gender'],
                    'membership_tier_id' => $tier->id,
                    'loyalty_points' => $data['loyalty_points'],
                    'wallet_balance' => $data['wallet_balance'],
                    'total_spent' => $data['total_spent'],
                    'total_orders' => $data['total_orders'],
                    'segment' => $data['segment'],
                    'preferences' => $data['preferences'],
                    'is_active' => true,
                ]
            );

            $createdCustomers[$data['phone']] = $customer;
        }

        /*
        |--------------------------------------------------------------------------
        | 4. Loyalty Points
        |--------------------------------------------------------------------------
        */

        $this->seedLoyaltyPoints(
            $branchId,
            $createdCustomers,
            $customersData
        );

        /*
        |--------------------------------------------------------------------------
        | 5. Wallet Transactions
        |--------------------------------------------------------------------------
        */

        $this->seedWalletTransactions(
            $branchId,
            $createdCustomers,
            $customersData
        );

        /*
        |--------------------------------------------------------------------------
        | 6. Customer Feedback
        |--------------------------------------------------------------------------
        */

        $this->seedFeedbacks(
            $branchId,
            $createdCustomers
        );

        $this->command->info(
            'Customer, Membership, Loyalty, Wallet and Feedback seeded successfully for Main Branch!'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Customer List
    |--------------------------------------------------------------------------
    */

    private function getCustomerList(): array
    {
        return [
            // VIP / HIGH SPENDERS
            [
                'phone' => '9841000001',
                'name' => 'Ram Bahadur Thapa',
                'email' => 'ram.thapa@example.com',
                'dob' => '1990-05-15',
                'anniversary' => null,
                'address' => 'Koteshwor, Kathmandu',
                'gender' => 'male',
                'loyalty_points' => 12500,
                'wallet_balance' => 500.00,
                'total_spent' => 250000.00,
                'total_orders' => 150,
                'segment' => 'vip',
                'preferences' => 'Spicy food, Window seat',
            ],
            [
                'phone' => '9841000002',
                'name' => 'Sita Sharma',
                'email' => 'sita.sharma@example.com',
                'dob' => '1995-08-20',
                'anniversary' => null,
                'address' => 'Lalitpur, Pulchowk',
                'gender' => 'female',
                'loyalty_points' => 5400,
                'wallet_balance' => 1200.00,
                'total_spent' => 85000.00,
                'total_orders' => 42,
                'segment' => 'vip',
                'preferences' => 'Vegetarian, Quiet zone',
            ],
            [
                'phone' => '9841000003',
                'name' => 'Anil Gurung',
                'email' => 'anil.gurung@example.com',
                'dob' => '1988-12-01',
                'anniversary' => null,
                'address' => 'Baneshwor, Kathmandu',
                'gender' => 'male',
                'loyalty_points' => 3200,
                'wallet_balance' => 800.00,
                'total_spent' => 65000.00,
                'total_orders' => 35,
                'segment' => 'vip',
                'preferences' => 'Extra spicy, No onion',
            ],

            // REGULAR CUSTOMERS
            [
                'phone' => '9841000004',
                'name' => 'Hari Krishna',
                'email' => null,
                'dob' => null,
                'anniversary' => null,
                'address' => 'Pokhara',
                'gender' => 'male',
                'loyalty_points' => 350,
                'wallet_balance' => 0.00,
                'total_spent' => 8000.00,
                'total_orders' => 8,
                'segment' => 'regular',
                'preferences' => null,
            ],
            [
                'phone' => '9841000005',
                'name' => 'Puja Shrestha',
                'email' => 'puja.shrestha@example.com',
                'dob' => '1992-03-18',
                'anniversary' => null,
                'address' => 'Bhaktapur',
                'gender' => 'female',
                'loyalty_points' => 680,
                'wallet_balance' => 150.00,
                'total_spent' => 15000.00,
                'total_orders' => 12,
                'segment' => 'regular',
                'preferences' => 'Less spicy',
            ],
            [
                'phone' => '9841000006',
                'name' => 'Bikash Tamang',
                'email' => 'bikash.t@example.com',
                'dob' => '1985-07-25',
                'anniversary' => null,
                'address' => 'Chabahil, Kathmandu',
                'gender' => 'male',
                'loyalty_points' => 890,
                'wallet_balance' => 200.00,
                'total_spent' => 18500.00,
                'total_orders' => 15,
                'segment' => 'regular',
                'preferences' => 'Window seat',
            ],
            [
                'phone' => '9841000007',
                'name' => 'Nisha Adhikari',
                'email' => 'nisha.a@example.com',
                'dob' => '1998-11-10',
                'anniversary' => null,
                'address' => 'Lazimpat, Kathmandu',
                'gender' => 'female',
                'loyalty_points' => 450,
                'wallet_balance' => 50.00,
                'total_spent' => 9500.00,
                'total_orders' => 9,
                'segment' => 'regular',
                'preferences' => 'Vegetarian only',
            ],
            [
                'phone' => '9841000008',
                'name' => 'Kiran Maharjan',
                'email' => 'kiran.m@example.com',
                'dob' => '1987-04-05',
                'anniversary' => null,
                'address' => 'Patan, Lalitpur',
                'gender' => 'male',
                'loyalty_points' => 1200,
                'wallet_balance' => 300.00,
                'total_spent' => 22000.00,
                'total_orders' => 18,
                'segment' => 'regular',
                'preferences' => 'Corner table',
            ],
            [
                'phone' => '9841000009',
                'name' => 'Sabina Rai',
                'email' => 'sabina.rai@example.com',
                'dob' => '1993-09-12',
                'anniversary' => null,
                'address' => 'Gongabu, Kathmandu',
                'gender' => 'female',
                'loyalty_points' => 550,
                'wallet_balance' => 0.00,
                'total_spent' => 12000.00,
                'total_orders' => 10,
                'segment' => 'regular',
                'preferences' => null,
            ],
            [
                'phone' => '9841000010',
                'name' => 'Deepak Shrestha',
                'email' => 'deepak.s@example.com',
                'dob' => '1980-01-30',
                'anniversary' => null,
                'address' => 'Kalanki, Kathmandu',
                'gender' => 'male',
                'loyalty_points' => 1500,
                'wallet_balance' => 500.00,
                'total_spent' => 28000.00,
                'total_orders' => 22,
                'segment' => 'regular',
                'preferences' => 'Extra spicy',
            ],

            // NEW CUSTOMERS
            [
                'phone' => '9841000011',
                'name' => 'Aarav Joshi',
                'email' => 'aarav.joshi@example.com',
                'dob' => '2000-06-15',
                'anniversary' => null,
                'address' => 'Maharajgunj, Kathmandu',
                'gender' => 'male',
                'loyalty_points' => 100,
                'wallet_balance' => 0.00,
                'total_spent' => 2000.00,
                'total_orders' => 2,
                'segment' => 'new',
                'preferences' => null,
            ],
            [
                'phone' => '9841000012',
                'name' => 'Priya Basnet',
                'email' => 'priya.b@example.com',
                'dob' => '1996-02-28',
                'anniversary' => null,
                'address' => 'Budhanilkantha',
                'gender' => 'female',
                'loyalty_points' => 50,
                'wallet_balance' => 0.00,
                'total_spent' => 1500.00,
                'total_orders' => 1,
                'segment' => 'new',
                'preferences' => 'No dairy',
            ],
            [
                'phone' => '9841000013',
                'name' => 'Rohan Karki',
                'email' => null,
                'dob' => null,
                'anniversary' => null,
                'address' => 'Bhaktapur',
                'gender' => 'male',
                'loyalty_points' => 80,
                'wallet_balance' => 0.00,
                'total_spent' => 1800.00,
                'total_orders' => 2,
                'segment' => 'new',
                'preferences' => null,
            ],
            [
                'phone' => '9841000014',
                'name' => 'Sneha Magar',
                'email' => 'sneha.magar@example.com',
                'dob' => '1999-08-08',
                'anniversary' => null,
                'address' => 'Boudha, Kathmandu',
                'gender' => 'female',
                'loyalty_points' => 30,
                'wallet_balance' => 0.00,
                'total_spent' => 800.00,
                'total_orders' => 1,
                'segment' => 'new',
                'preferences' => null,
            ],
            [
                'phone' => '9841000015',
                'name' => 'Nabin Lama',
                'email' => 'nabin.lama@example.com',
                'dob' => '1994-05-22',
                'anniversary' => null,
                'address' => 'Kirtipur',
                'gender' => 'male',
                'loyalty_points' => 120,
                'wallet_balance' => 50.00,
                'total_spent' => 3000.00,
                'total_orders' => 3,
                'segment' => 'new',
                'preferences' => 'Spicy',
            ],

            // INACTIVE CUSTOMERS
            [
                'phone' => '9841000016',
                'name' => 'Manoj Bhandari',
                'email' => 'manoj.b@example.com',
                'dob' => '1983-10-10',
                'anniversary' => null,
                'address' => 'Patan',
                'gender' => 'male',
                'loyalty_points' => 200,
                'wallet_balance' => 0.00,
                'total_spent' => 5000.00,
                'total_orders' => 5,
                'segment' => 'inactive',
                'preferences' => null,
            ],
            [
                'phone' => '9841000017',
                'name' => 'Sarita Poudel',
                'email' => 'sarita.p@example.com',
                'dob' => '1991-07-14',
                'anniversary' => null,
                'address' => 'Baneshwor',
                'gender' => 'female',
                'loyalty_points' => 0,
                'wallet_balance' => 0.00,
                'total_spent' => 2500.00,
                'total_orders' => 3,
                'segment' => 'inactive',
                'preferences' => null,
            ],
            [
                'phone' => '9841000018',
                'name' => 'Rajesh Hamal',
                'email' => null,
                'dob' => null,
                'anniversary' => null,
                'address' => 'Kathmandu',
                'gender' => 'male',
                'loyalty_points' => 50,
                'wallet_balance' => 0.00,
                'total_spent' => 1200.00,
                'total_orders' => 1,
                'segment' => 'new',
                'preferences' => null,
            ],
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Determine Membership Tier
    |--------------------------------------------------------------------------
    */

    private function determineTier(float $totalSpent, array $tiers): string
    {
        $sorted = collect($tiers)->sortByDesc('min_spend');

        foreach ($sorted as $tier) {
            if ($totalSpent >= $tier['min_spend']) {
                return $tier['name'];
            }
        }

        return 'Silver';
    }

    /*
    |--------------------------------------------------------------------------
    | Seed Loyalty Points
    |--------------------------------------------------------------------------
    */

    private function seedLoyaltyPoints(
        int $branchId,
        array $customers,
        array $customerData
    ): void {
        foreach ($customerData as $data) {

            $customer = $customers[$data['phone']] ?? null;

            if (!$customer || $data['loyalty_points'] <= 0) {
                continue;
            }

            LoyaltyPoint::updateOrCreate(
                [
                    'branch_id' => $branchId,
                    'customer_id' => $customer->id,
                    'type' => 'earned',
                    'remarks' => 'Signup bonus + initial purchases',
                ],
                [
                    'order_id' => null,
                    'points' => $data['loyalty_points'],
                    'point_value' => $data['loyalty_points'] * 0.10,
                    'expiry_date' => Carbon::now()->addYear()->toDateString(),
                ]
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Seed Wallet Transactions
    |--------------------------------------------------------------------------
    */

    private function seedWalletTransactions(
        int $branchId,
        array $customers,
        array $customerData
    ): void {
        foreach ($customerData as $data) {

            $customer = $customers[$data['phone']] ?? null;

            if (!$customer || $data['wallet_balance'] <= 0) {
                continue;
            }

            WalletTransaction::updateOrCreate(
                [
                    'branch_id' => $branchId,
                    'customer_id' => $customer->id,
                    'type' => 'credit',
                    'reference_type' => 'manual',
                    'reference_id' => null,
                ],
                [
                    'amount' => $data['wallet_balance'],
                    'balance_after' => $data['wallet_balance'],
                    'remarks' => 'Initial wallet balance (Fonepay top-up)',
                ]
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Seed Customer Feedback
    |--------------------------------------------------------------------------
    */

    private function seedFeedbacks(
        int $branchId,
        array $customers
    ): void {
        $sampleFeedbacks = [
            [
                'phone' => '9841000001',
                'rating' => 5,
                'comments' => 'Food was amazing and service was very quick!',
                'type' => 'compliment',
                'status' => 'resolved',
            ],
            [
                'phone' => '9841000002',
                'rating' => 4,
                'comments' => 'Great vegetarian options, but noisy environment.',
                'type' => 'suggestion',
                'status' => 'open',
            ],
            [
                'phone' => '9841000004',
                'rating' => 3,
                'comments' => 'Food was good but waiting time was a bit long.',
                'type' => 'suggestion',
                'status' => 'open',
            ],
            [
                'phone' => '9841000006',
                'rating' => 5,
                'comments' => 'Best momo in town! Will definitely come back.',
                'type' => 'compliment',
                'status' => 'resolved',
            ],
            [
                'phone' => '9841000010',
                'rating' => 2,
                'comments' => 'Order was served cold, please improve.',
                'type' => 'complaint',
                'status' => 'in_progress',
            ],
        ];

        foreach ($sampleFeedbacks as $feedback) {

            $customer = $customers[$feedback['phone']] ?? null;

            if (!$customer) {
                continue;
            }

            CustomerFeedback::updateOrCreate(
                [
                    'customer_id' => $customer->id,
                    'branch_id' => $branchId,
                    'rating' => $feedback['rating'],
                ],
                [
                    'order_id' => null,
                    'comments' => $feedback['comments'],
                    'type' => $feedback['type'],
                    'status' => $feedback['status'],
                ]
            );
        }
    }
}
