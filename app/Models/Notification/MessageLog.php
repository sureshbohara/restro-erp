<?php

namespace App\Models\Notification;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MessageLog extends Model
{
    protected $fillable = [
        'campaign_id',
        'branch_id',
        'customer_id',
        'channel',
        'recipient',
        'template',
        'message',
        'status',
        'error',
        'sent_at',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Branch\Branch::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(\App\Models\CRM\Customer::class);
    }

    // ⭐ Add this relationship
    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }
}