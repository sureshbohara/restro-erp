<?php

namespace App\Models\Kitchen;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Order\OrderItem;
use Carbon\Carbon;

class KitchenOrderItem extends Model
{
    protected $fillable = [
        'kitchen_order_id',
        'order_item_id',
        'status',
        'started_at',
        'ready_at',
        'notes',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'ready_at' => 'datetime',
    ];

    public function kitchenOrder(): BelongsTo
    {
        return $this->belongsTo(KitchenOrder::class);
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

   
    public function getElapsedMinutesAttribute(): int
    {
        $startTime = $this->started_at ?? $this->kitchenOrder->created_at;
        return Carbon::parse($startTime)->diffInMinutes(now());
    }
}