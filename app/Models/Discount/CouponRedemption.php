<?php

namespace App\Models\Discount;

use Illuminate\Database\Eloquent\Model;

class CouponRedemption extends Model
{
    protected $fillable = [
        'coupon_id',
        'customer_id',
        'order_id',
        'discount_amount',
    ];

    protected $casts = [
        'discount_amount' => 'decimal:2',
    ];

    public function coupon()
    {
        return $this->belongsTo(Coupon::class);
    }

    public function customer()
    {
        return $this->belongsTo(\App\Models\CRM\Customer::class);
    }

    public function order()
    {
        return $this->belongsTo(\App\Models\Order\Order::class);
    }
}