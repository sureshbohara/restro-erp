<?php

namespace App\Models\Discount;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasStatus;

class Discount extends Model
{
    use HasStatus;

    protected $fillable = [
        'branch_id',
        'name',
        'type',
        'value',
        'applies_to',
        'target_id',
        'min_order_amount',
        'start_time',
        'end_time',
        'valid_from',
        'valid_to',
        'requires_approval',
        'is_active',
    ];

    protected $casts = [
        'value' => 'decimal:2',
        'min_order_amount' => 'decimal:2',
        'valid_from' => 'date',
        'valid_to' => 'date',
        'requires_approval' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function coupons()
    {
        return $this->hasMany(Coupon::class);
    }
}