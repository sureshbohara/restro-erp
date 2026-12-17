<?php

namespace App\Models\Order;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Auth\User;

class OrderTransfer extends Model
{
    protected $fillable = [
        'from_order_id',
        'to_order_id',
        'type',
        'remarks',
        'created_by',
    ];

    public function fromOrder(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'from_order_id');
    }

    public function toOrder(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'to_order_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}