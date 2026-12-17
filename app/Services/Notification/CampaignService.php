<?php

namespace App\Services\Notification;

use App\Models\Notification\Campaign;
use App\Models\Notification\MessageLog;
use App\Models\CRM\Customer;
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CampaignService extends BaseService
{
    protected array $searchable = ['name'];
    protected array $filterable = ['status', 'channel'];
    protected array $relations = ['branch:id,name'];

    protected function model(): string
    {
        return Campaign::class;
    }

    public function send(Campaign $campaign): void
    {
        DB::transaction(function () use ($campaign) {
  
            $campaign->update([
                'status' => 'sent',
                'sent_at' => now(),
            ]);

         
            $customers = $this->getRecipientsBySegment($campaign->segment_id);

            if ($customers->isEmpty()) {
                Log::warning("Campaign #{$campaign->id} has no recipients for segment: {$campaign->segment_id}");
                return;
            }

      
            $logsToInsert = [];
            $now = now();

            foreach ($customers as $customer) {
                $recipient = $this->getRecipientByChannel($campaign->channel, $customer);

                if (empty($recipient)) {
                    continue;
                }

                $logsToInsert[] = [
                    'campaign_id' => $campaign->id,
                    'branch_id' => $campaign->branch_id,
                    'customer_id' => $customer->id,
                    'channel' => $campaign->channel,
                    'recipient' => $recipient,
                    'template' => null,
                    'message' => $campaign->message,
                    'status' => 'queued',
                    'error' => null,
                    'sent_at' => null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

  
            if (!empty($logsToInsert)) {
                foreach (array_chunk($logsToInsert, 500) as $chunk) {
                    MessageLog::insert($chunk);
                }
                Log::info("Campaign #{$campaign->id} created " . count($logsToInsert) . " message logs.");
            }
        });
    }

    public function cancel(Campaign $campaign): void
    {
        $campaign->update(['status' => 'cancelled']);
    }

    public function getChannels(): array
    {
        return [
            ['value' => 'sms', 'label' => 'SMS'],
            ['value' => 'email', 'label' => 'Email'],
            ['value' => 'whatsapp', 'label' => 'WhatsApp'],
        ];
    }

    public function getStatuses(): array
    {
        return [
            ['value' => 'draft', 'label' => 'Draft'],
            ['value' => 'scheduled', 'label' => 'Scheduled'],
            ['value' => 'sent', 'label' => 'Sent'],
            ['value' => 'cancelled', 'label' => 'Cancelled'],
        ];
    }

    public function getSegments(): array
    {
        return [
            ['value' => 'all', 'label' => 'All Customers'],
            ['value' => 'vip', 'label' => 'VIP Customers'],
            ['value' => 'regular', 'label' => 'Regular Customers'],
            ['value' => 'new', 'label' => 'New Customers'],
            ['value' => 'inactive', 'label' => 'Inactive Customers'],
        ];
    }

    private function getRecipientsBySegment(?string $segmentId)
    {
        $query = Customer::query()->where('is_active', true);

        return match ($segmentId) {
            'vip' => $query->where('is_vip', true)->get(),
            'regular' => $query->where('is_vip', false)->get(),
            'new' => $query->where('created_at', '>=', now()->subDays(30))->get(),
            'inactive' => $query->where('last_order_at', '<', now()->subDays(90))->get(),
            default => $query->get(),
        };
    }

    private function getRecipientByChannel(string $channel, Customer $customer): ?string
    {
        return match ($channel) {
            'sms', 'whatsapp' => $customer->phone ?? null,
            'email' => $customer->email ?? null,
            default => null,
        };
    }
}