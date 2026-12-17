<?php

namespace App\Models\Delivery;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\HasBranch;
use App\Traits\HasStatus;

class DeliveryZone extends Model
{
    use HasBranch, HasStatus;

    protected $fillable = [
        'branch_id',
        'name',
        'delivery_charge',
        'min_order_amount',
        'estimated_minutes',
        'is_active',
    ];

    protected $casts = [
        'delivery_charge'   => 'decimal:2',
        'min_order_amount'  => 'decimal:2',
        'estimated_minutes' => 'integer',
        'is_active'         => 'boolean',
    ];

    public function deliveries(): HasMany
    {
        return $this->hasMany(Delivery::class, 'delivery_zone_id');
    }
}