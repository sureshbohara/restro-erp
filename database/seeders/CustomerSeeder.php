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
        $this->command->info("🔄 Customer, Membership, Loyalty seeding suru bhayo...");

    
        $tiers = [
            [
                'name'              => 'Silver',
                'min_spend'         => 0.00,
                'discount_percent'  => 0.00,
                'points_multiplier' => 1.00,
                'is_active'         => true,
            ],
            [
                'name'              => 'Gold',
                'min_spend'         => 15000.00,
                'discount_percent'  => 5.00,
                'points_multiplier' => 1.50,
                'is_active'         => true,
            ],
            [
                'name'              => 'Platinum',
                'min_spend'         => 50000.00,
                'discount_percent'  => 10.00,
                'points_multiplier' => 2.00,
                'is_active'         => true,
            ],
            [
                'name'              => 'Diamond',
                'min_spend'         => 200000.00,
                'discount_percent'  => 15.00,
                'points_multiplier' => 3.00,
                'is_active'         => true,
            ],
        ];

        $tierMap = [];
        foreach ($tiers as $t) {
            $tierMap[$t['name']] = MembershipTier::updateOrCreate(['name' => $t['name']], $t);
        }

    
        $customersData = $this->getCustomerList();

        $createdCustomers = [];

        foreach ($customersData as $index => $data) {
   
            $tierName = $this->determineTier($data['total_spent'], $tiers);
            $tier     = $tierMap[$tierName];

      
            $code = 'CUST-' . str_pad($index + 1, 5, '0', STR_PAD_LEFT);

            $customer = Customer::updateOrCreate(
                ['phone' => $data['phone']],
                [
                    'code'                => $code,
                    'name'                => $data['name'],
                    'email'               => $data['email'],
                    'dob'                 => $data['dob'],
                    'anniversary'         => $data['anniversary'] ?? null,
                    'address'             => $data['address'],
                    'gender'              => $data['gender'],
                    'membership_tier_id'  => $tier->id,
                    'loyalty_points'      => $data['loyalty_points'],
                    'wallet_balance'      => $data['wallet_balance'],
                    'total_spent'         => $data['total_spent'],
                    'total_orders'        => $data['total_orders'],
                    'segment'             => $data['segment'],
                    'preferences'         => $data['preferences'],
                    'is_active'           => true,
                ]
            );

     
            $createdCustomers[$data['phone']] = $customer;
        }

 
        $this->seedLoyaltyPoints($createdCustomers, $customersData);

 
        $this->seedWalletTransactions($createdCustomers, $customersData);

   
        $this->seedFeedbacks($createdCustomers, $customersData);

        $this->command->info("✅ Customer, Membership, Loyalty, Wallet ra Feedback Data Successfully Seeded!");
    }

 
    private function getCustomerList(): array
    {
        return [
            // --- VIP / HIGH SPENDERS ---
            [
                'phone' => '9841000001', 'name' => 'Ram Bahadur Thapa',
                'email' => 'ram.thapa@example.com', 'dob' => '1990-05-15',
                'address' => 'Koteshwor, Kathmandu', 'gender' => 'male',
                'loyalty_points' => 12500, 'wallet_balance' => 500.00,
                'total_spent' => 250000.00, 'total_orders' => 150,
                'segment' => 'vip', 'preferences' => 'Spicy food, Window seat',
            ],
            [
                'phone' => '9841000002', 'name' => 'Sita Sharma',
                'email' => 'sita.sharma@example.com', 'dob' => '1995-08-20',
                'address' => 'Lalitpur, Pulchowk', 'gender' => 'female',
                'loyalty_points' => 5400, 'wallet_balance' => 1200.00,
                'total_spent' => 85000.00, 'total_orders' => 42,
                'segment' => 'vip', 'preferences' => 'Vegetarian, Quiet zone',
            ],
            [
                'phone' => '9841000003', 'name' => 'Anil Gurung',
                'email' => 'anil.gurung@example.com', 'dob' => '1988-12-01',
                'address' => 'Baneshwor, Kathmandu', 'gender' => 'male',
                'loyalty_points' => 3200, 'wallet_balance' => 800.00,
                'total_spent' => 65000.00, 'total_orders' => 35,
                'segment' => 'vip', 'preferences' => 'Extra spicy, No onion',
            ],

            // --- REGULAR CUSTOMERS ---
            [
                'phone' => '9841000004', 'name' => 'Hari Krishna',
                'email' => null, 'dob' => null,
                'address' => 'Pokhara', 'gender' => 'male',
                'loyalty_points' => 350, 'wallet_balance' => 0.00,
                'total_spent' => 8000.00, 'total_orders' => 8,
                'segment' => 'regular', 'preferences' => null,
            ],
            [
                'phone' => '9841000005', 'name' => 'Puja Shrestha',
                'email' => 'puja.shrestha@example.com', 'dob' => '1992-03-18',
                'address' => 'Bhaktapur', 'gender' => 'female',
                'loyalty_points' => 680, 'wallet_balance' => 150.00,
                'total_spent' => 15000.00, 'total_orders' => 12,
                'segment' => 'regular', 'preferences' => 'Less spicy',
            ],
            [
                'phone' => '9841000006', 'name' => 'Bikash Tamang',
                'email' => 'bikash.t@example.com', 'dob' => '1985-07-25',
                'address' => 'Chabahil, Kathmandu', 'gender' => 'male',
                'loyalty_points' => 890, 'wallet_balance' => 200.00,
                'total_spent' => 18500.00, 'total_orders' => 15,
                'segment' => 'regular', 'preferences' => 'Window seat',
            ],
            [
                'phone' => '9841000007', 'name' => 'Nisha Adhikari',
                'email' => 'nisha.a@example.com', 'dob' => '1998-11-10',
                'address' => 'Lazimpat, Kathmandu', 'gender' => 'female',
                'loyalty_points' => 450, 'wallet_balance' => 50.00,
                'total_spent' => 9500.00, 'total_orders' => 9,
                'segment' => 'regular', 'preferences' => 'Vegetarian only',
            ],
            [
                'phone' => '9841000008', 'name' => 'Kiran Maharjan',
                'email' => 'kiran.m@example.com', 'dob' => '1987-04-05',
                'address' => 'Patan, Lalitpur', 'gender' => 'male',
                'loyalty_points' => 1200, 'wallet_balance' => 300.00,
                'total_spent' => 22000.00, 'total_orders' => 18,
                'segment' => 'regular', 'preferences' => 'Corner table',
            ],
            [
                'phone' => '9841000009', 'name' => 'Sabina Rai',
                'email' => 'sabina.rai@example.com', 'dob' => '1993-09-12',
                'address' => 'Gongabu, Kathmandu', 'gender' => 'female',
                'loyalty_points' => 550, 'wallet_balance' => 0.00,
                'total_spent' => 12000.00, 'total_orders' => 10,
                'segment' => 'regular', 'preferences' => null,
            ],
            [
                'phone' => '9841000010', 'name' => 'Deepak Shrestha',
                'email' => 'deepak.s@example.com', 'dob' => '1980-01-30',
                'address' => 'Kalanki, Kathmandu', 'gender' => 'male',
                'loyalty_points' => 1500, 'wallet_balance' => 500.00,
                'total_spent' => 28000.00, 'total_orders' => 22,
                'segment' => 'regular', 'preferences' => 'Extra spicy',
            ],

            // --- NEW CUSTOMERS ---
            [
                'phone' => '9841000011', 'name' => 'Aarav Joshi',
                'email' => 'aarav.joshi@example.com', 'dob' => '2000-06-15',
                'address' => 'Maharajgunj, Kathmandu', 'gender' => 'male',
                'loyalty_points' => 100, 'wallet_balance' => 0.00,
                'total_spent' => 2000.00, 'total_orders' => 2,
                'segment' => 'new', 'preferences' => null,
            ],
            [
                'phone' => '9841000012', 'name' => 'Priya Basnet',
                'email' => 'priya.b@example.com', 'dob' => '1996-02-28',
                'address' => 'Budhanilkantha', 'gender' => 'female',
                'loyalty_points' => 50, 'wallet_balance' => 0.00,
                'total_spent' => 1500.00, 'total_orders' => 1,
                'segment' => 'new', 'preferences' => 'No dairy',
            ],
            [
                'phone' => '9841000013', 'name' => 'Rohan Karki',
                'email' => null, 'dob' => null,
                'address' => 'Bhaktapur', 'gender' => 'male',
                'loyalty_points' => 80, 'wallet_balance' => 0.00,
                'total_spent' => 1800.00, 'total_orders' => 2,
                'segment' => 'new', 'preferences' => null,
            ],
            [
                'phone' => '9841000014', 'name' => 'Sneha Magar',
                'email' => 'sneha.magar@example.com', 'dob' => '1999-08-08',
                'address' => 'Boudha, Kathmandu', 'gender' => 'female',
                'loyalty_points' => 30, 'wallet_balance' => 0.00,
                'total_spent' => 800.00, 'total_orders' => 1,
                'segment' => 'new', 'preferences' => null,
            ],
            [
                'phone' => '9841000015', 'name' => 'Nabin Lama',
                'email' => 'nabin.lama@example.com', 'dob' => '1994-05-22',
                'address' => 'Kirtipur', 'gender' => 'male',
                'loyalty_points' => 120, 'wallet_balance' => 50.00,
                'total_spent' => 3000.00, 'total_orders' => 3,
                'segment' => 'new', 'preferences' => 'Spicy',
            ],

    
            [
                'phone' => '9841000016', 'name' => 'Manoj Bhandari',
                'email' => 'manoj.b@example.com', 'dob' => '1983-10-10',
                'address' => 'Patan', 'gender' => 'male',
                'loyalty_points' => 200, 'wallet_balance' => 0.00,
                'total_spent' => 5000.00, 'total_orders' => 5,
                'segment' => 'inactive', 'preferences' => null,
            ],
            [
                'phone' => '9841000017', 'name' => 'Sarita Poudel',
                'email' => 'sarita.p@example.com', 'dob' => '1991-07-14',
                'address' => 'Baneshwor', 'gender' => 'female',
                'loyalty_points' => 0, 'wallet_balance' => 0.00,
                'total_spent' => 2500.00, 'total_orders' => 3,
                'segment' => 'inactive', 'preferences' => null,
            ],

          
            [
                'phone' => '9841000018', 'name' => 'Rajesh Hamal',
                'email' => null, 'dob' => null,
                'address' => 'Kathmandu', 'gender' => 'male',
                'loyalty_points' => 50, 'wallet_balance' => 0.00,
                'total_spent' => 1200.00, 'total_orders' => 1,
                'segment' => 'new', 'preferences' => null,
            ],
        ];
    }

  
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

    private function seedLoyaltyPoints(array $customers, array $customerData): void
    {
        foreach ($customerData as $data) {
            $customer = $customers[$data['phone']] ?? null;

            if (!$customer || $data['loyalty_points'] <= 0) {
                continue;
            }


            LoyaltyPoint::updateOrCreate(
                [
                    'customer_id' => $customer->id,
                    'type'        => 'earned',
                    'remarks'     => 'Signup bonus + initial purchases',
                ],
                [
                    'order_id'    => null,
                    'points'      => $data['loyalty_points'],
                    'point_value' => $data['loyalty_points'] * 0.10, 
                    'expiry_date' => Carbon::now()->addYear(),
                ]
            );
        }
    }


    private function seedWalletTransactions(array $customers, array $customerData): void
    {
        foreach ($customerData as $data) {
            $customer = $customers[$data['phone']] ?? null;

            if (!$customer || $data['wallet_balance'] <= 0) {
                continue;
            }

     
            WalletTransaction::updateOrCreate(
                [
                    'customer_id'    => $customer->id,
                    'type'           => 'credit',
                    'reference_type' => 'manual',
                    'reference_id'   => null,
                ],
                [
                    'amount'        => $data['wallet_balance'],
                    'balance_after' => $data['wallet_balance'],
                    'remarks'       => 'Initial wallet balance (Fonepay top-up)',
                ]
            );
        }
    }


    private function seedFeedbacks(array $customers, array $customerData): void
    {
        $branch = Branch::orderBy('id')->first();

        if (!$branch) {
            $this->command->warn("⚠️ Branch bhetena — CustomerFeedback skip.");
            return;
        }

 
        $sampleFeedbacks = [
            [
                'phone'    => '9841000001',
                'rating'   => 5,
                'comments' => 'Food was amazing and service was very quick!',
                'type'     => 'compliment',
                'status'   => 'resolved',
            ],
            [
                'phone'    => '9841000002',
                'rating'   => 4,
                'comments' => 'Great vegetarian options, but noisy environment.',
                'type'     => 'suggestion',
                'status'   => 'open',
            ],
            [
                'phone'    => '9841000004',
                'rating'   => 3,
                'comments' => 'Food was good but waiting time was a bit long.',
                'type'     => 'suggestion',
                'status'   => 'open',
            ],
            [
                'phone'    => '9841000006',
                'rating'   => 5,
                'comments' => 'Best momo in town! Will definitely come back.',
                'type'     => 'compliment',
                'status'   => 'resolved',
            ],
            [
                'phone'    => '9841000010',
                'rating'   => 2,
                'comments' => 'Order was served cold, please improve.',
                'type'     => 'complaint',
                'status'   => 'in_progress',
            ],
        ];

        foreach ($sampleFeedbacks as $fb) {
            $customer = $customers[$fb['phone']] ?? null;

            if (!$customer) {
                continue;
            }

            CustomerFeedback::updateOrCreate(
                [
                    'customer_id' => $customer->id,
                    'branch_id'   => $branch->id,
                    'rating'      => $fb['rating'],
                ],
                [
                    'order_id' => null,  
                    'comments' => $fb['comments'],
                    'type'     => $fb['type'],
                    'status'   => $fb['status'],
                ]
            );
        }
    }
}