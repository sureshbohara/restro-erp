<?php

namespace App\Models\Online;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Order\Order;
use App\Traits\HasBranch;

class OnlineOrder extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'order_id',
        'source',
        'external_order_id',
        'customer_name',
        'customer_phone',
        'delivery_address',
        'total_amount',
        'status',
    ];

    protected $casts = [
        'total_amount' => 'decimal:2',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}