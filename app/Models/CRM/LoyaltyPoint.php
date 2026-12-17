<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasBranch;

class LoyaltyPoint extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id', 'customer_id', 'order_id', 'type', 'points', 'point_value', 'expiry_date', 'remarks',
    ];

    protected $casts = [
        'point_value' => 'decimal:2',
        'expiry_date' => 'date',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}