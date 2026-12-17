<?php

namespace App\Models\Purchase;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\Inventory\Store;
use App\Models\Auth\User;

class GoodsReceiveNote extends Model
{
    protected $fillable = [
        'grn_number',
        'purchase_order_id',
        'store_id',
        'receive_date',
        'challan_number',
        'remarks',
        'status',
        'received_by',
    ];

    protected $casts = [
        'receive_date' => 'date',
    ];

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'received_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(GrnItem::class, 'grn_id');
    }
}