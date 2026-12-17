<?php

namespace Database\Seeders;

use App\Models\Branch\Branch;
use App\Models\CRM\Customer;
use App\Models\Notification\Campaign;
use App\Models\Notification\MessageLog;
use App\Models\Auth\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MarketingSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Marketing Campaigns ra Message Logs seeding suru bhayo...");

        $branches = Branch::orderBy('id')->get();

        if ($branches->isEmpty()) {
            $this->command->error('❌ Branch bhetena! Kripaya pahila BranchSeeder run garnuhos.');
            return;
        }

        foreach ($branches as $branch) {
            $this->seedForBranch($branch);
        }

        $this->seedInAppNotifications();

        $this->command->info("✅ Marketing Campaigns ra Message Logs Successfully Seeded!");
    }

    private function seedForBranch(Branch $branch): void
    {
        $now = Carbon::now();

        $dashainCampaign = Campaign::updateOrCreate(
            [
                'branch_id' => $branch->id,
                'name'      => 'Dashain Special 20% Off',
            ],
            [
                'channel'      => 'sms',
                'message'      => 'Namaste! Dashain ko shubhakamana. Hamro restaurant ma 20% discount paunu hos. Code: DASHAIN20',
                'segment_id'   => null, 
                'status'       => 'sent',
                'scheduled_at' => $now->copy()->subDays(2),
                'sent_at'      => $now->copy()->subDays(2)->addHour(),
            ]
        );

 
        Campaign::updateOrCreate(
            ['branch_id' => $branch->id, 'name' => 'New Year 2025 Promo'],
            [
                'channel'      => 'sms',
                'message'      => 'Happy New Year 2025! Visit us for a special 25% discount. Code: NEWYEAR25',
                'segment_id'   => null,
                'status'       => 'scheduled',
                'scheduled_at' => $now->copy()->addDays(7),
                'sent_at'      => null,
            ]
        );


        Campaign::updateOrCreate(
            ['branch_id' => $branch->id, 'name' => 'Weekend Flash Sale'],
            [
                'channel'      => 'email',
                'message'      => 'This weekend only! Flat 15% off on all orders. Book now!',
                'segment_id'   => null,
                'status'       => 'draft',
                'scheduled_at' => null,
                'sent_at'      => null,
            ]
        );

        // Take a few customers to simulate bulk sending
        $customers = Customer::where('is_active', true)
            ->inRandomOrder()
            ->limit(5)
            ->get();

        if ($customers->isEmpty()) {
            $this->command->warn("⚠️ Branch #{$branch->id} ma customer bhetena. Message logs skip gariyo.");
            return;
        }

        DB::transaction(function () use ($branch, $customers, $dashainCampaign, $now) {
            foreach ($customers as $customer) {
                MessageLog::updateOrCreate(
                    [
                        'recipient' => $customer->phone,
                        'template'  => $dashainCampaign->name,
                        'channel'   => 'sms',
                    ],
                    [
                        'branch_id'   => $branch->id,
                        'customer_id' => $customer->id,
                        'message'     => 'Namaste! Dashain ko shubhakamana...',
                        'status'      => 'delivered',
                        'sent_at'     => $now->copy()->subDays(2)->addHour(),
                    ]
                );
            }

            MessageLog::updateOrCreate(
                [
                    'recipient' => 'invalid-email@example.com',
                    'template'  => 'Welcome Offer',
                    'channel'   => 'email',
                ],
                [
                    'branch_id'   => $branch->id,
                    'customer_id' => null,
                    'message'     => 'Welcome to our restaurant!',
                    'status'      => 'failed',
                    'error'       => 'Invalid email address format',
                    'sent_at'     => null,
                ]
            );

 
            MessageLog::updateOrCreate(
                [
                    'recipient' => '9800000001',
                    'template'  => 'Order Ready Notification',
                    'channel'   => 'sms',
                ],
                [
                    'branch_id'   => $branch->id,
                    'customer_id' => null,
                    'message'     => 'Tapaiko order ready bhayo. Picking counter ma aunu hola.',
                    'status'      => 'queued',
                    'error'       => null,
                    'sent_at'     => null,
                ]
            );

  
            $firstCustomer = $customers->first();
            MessageLog::updateOrCreate(
                [
                    'recipient' => $firstCustomer->phone,
                    'template'  => 'Weekend Promo',
                    'channel'   => 'whatsapp',
                ],
                [
                    'branch_id'   => $branch->id,
                    'customer_id' => $firstCustomer->id,
                    'message'     => 'Weekend special! 15% off on all items.',
                    'status'      => 'delivered',
                    'sent_at'     => $now->copy()->subHours(6),
                ]
            );
        });
    }


    private function seedInAppNotifications(): void
    {
        $users = User::where('is_active', true)->limit(3)->get();

        if ($users->isEmpty()) {
            return;
        }

        $samples = [
            [
                'type' => 'App\\Notifications\\OrderReadyNotification',
                'data' => [
                    'title'   => 'Order Ready',
                    'message' => 'Order #ORD-00001 is ready to serve.',
                    'icon'    => 'check-circle',
                    'link'    => '/order/orders/1',
                ],
            ],
            [
                'type' => 'App\\Notifications\\LowStockNotification',
                'data' => [
                    'title'   => 'Low Stock Alert',
                    'message' => 'Chicken stock is below reorder level.',
                    'icon'    => 'alert-triangle',
                    'link'    => '/inventory/items/5',
                ],
            ],
            [
                'type' => 'App\\Notifications\\DailyReportNotification',
                'data' => [
                    'title'   => 'Daily Sales Report',
                    'message' => 'Yesterday total sales: Rs. 45,230',
                    'icon'    => 'chart-bar',
                    'link'    => '/reports/sales/daily',
                ],
            ],
        ];

        foreach ($users as $user) {
            foreach ($samples as $index => $n) {
                $exists = DB::table('notifications')
                    ->where('notifiable_type', get_class($user))
                    ->where('notifiable_id', $user->id)
                    ->where('type', $n['type'])
                    ->exists();

                if ($exists) {
                    continue;
                }

                DB::table('notifications')->insert([
                    'id'              => (string) Str::uuid(),
                    'type'            => $n['type'],
                    'notifiable_type' => get_class($user),
                    'notifiable_id'   => $user->id,
                    'data'            => json_encode($n['data']),
                    'read_at'         => $index === 0 ? now() : null, 
                    'created_at'      => now(),
                    'updated_at'      => now(),
                ]);
            }
        }
    }
}