<?php

namespace App\Models\Online;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Order\Order;
use App\Models\Table\Table;
use App\Traits\HasBranch;

class QrOrder extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'table_id',
        'order_id',
        'session_token',
        'customer_phone',
        'status',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function table(): BelongsTo
    {
        return $this->belongsTo(Table::class);
    }
}