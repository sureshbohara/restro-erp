<?php

namespace App\Models\Discount;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasStatus;

class Coupon extends Model
{
    use HasStatus;

    protected $fillable = [
        'code',
        'name',
        'discount_id',
        'type',
        'value',
        'max_usage',
        'used_count',
        'per_customer_limit',
        'valid_from',
        'valid_to',
        'is_active',
    ];

    protected $casts = [
        'value' => 'decimal:2',
        'valid_from' => 'date',
        'valid_to' => 'date',
        'is_active' => 'boolean',
        'used_count' => 'integer',
        'max_usage' => 'integer',
    ];

    public function discount()
    {
        return $this->belongsTo(Discount::class);
    }

    public function redemptions()
    {
        return $this->hasMany(CouponRedemption::class);
    }

    public function isExpired(): bool
    {
        return $this->valid_to && $this->valid_to->isPast();
    }

    public function isUsageLimitReached(): bool
    {
        return $this->max_usage && $this->used_count >= $this->max_usage;
    }
}