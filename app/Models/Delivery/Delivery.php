<?php

namespace App\Models\Delivery;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Order\Order;

class Delivery extends Model
{
    protected $fillable = [
        'order_id',
        'delivery_zone_id',
        'rider_id',
        'receiver_name',
        'receiver_phone',
        'delivery_address',
        'delivery_charge',
        'latitude',
        'longitude',
        'dispatched_at',
        'delivered_at',
        'status',
        'estimated_minutes',
        'notes',
    ];

    protected $casts = [
        'delivery_charge'   => 'decimal:2',
        'latitude'          => 'decimal:7',
        'longitude'         => 'decimal:7',
        'dispatched_at'     => 'datetime',
        'delivered_at'      => 'datetime',
        'estimated_minutes' => 'integer',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function zone(): BelongsTo
    {
        return $this->belongsTo(DeliveryZone::class, 'delivery_zone_id');
    }

    public function rider(): BelongsTo
    {
        return $this->belongsTo(Rider::class);
    }
}