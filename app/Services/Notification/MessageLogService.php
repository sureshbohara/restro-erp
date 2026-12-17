<?php

namespace App\Services\Notification;

use App\Models\Notification\MessageLog;
use App\Services\BaseService;

class MessageLogService extends BaseService
{
    protected array $searchable = ['recipient', 'message', 'template'];
    protected array $filterable = ['channel', 'status', 'campaign_id'];
    protected array $relations = ['customer:id,name,phone', 'branch:id,name', 'campaign:id,name'];

    protected function model(): string
    {
        return MessageLog::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): \Illuminate\Pagination\LengthAwarePaginator
    {
        $query = $this->query();

        if (!empty($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }
        if (!empty($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }

        return $query->latest('created_at')->paginate($perPage)->withQueryString();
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
            ['value' => 'queued', 'label' => 'Queued'],
            ['value' => 'sent', 'label' => 'Sent'],
            ['value' => 'delivered', 'label' => 'Delivered'],
            ['value' => 'failed', 'label' => 'Failed'],
        ];
    }
}