<?php

namespace App\Models\Discount;

use Illuminate\Database\Eloquent\Model;

class DiscountApproval extends Model
{
    protected $fillable = [
        'order_id',
        'requested_by',
        'approved_by',
        'discount_amount',
        'reason',
        'status',
    ];

    protected $casts = [
        'discount_amount' => 'decimal:2',
    ];

    public function order()
    {
        return $this->belongsTo(\App\Models\Order\Order::class);
    }
}