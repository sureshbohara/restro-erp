<?php

namespace App\Models\Purchase;

use Illuminate\Database\Eloquent\Model;

class GrnItem extends Model
{
    protected $fillable = [
        'grn_id',
        'po_item_id',
        'received_quantity',
        'accepted_quantity',
        'rejected_quantity',
        'remarks',
    ];

    protected $casts = [
        'received_quantity' => 'decimal:3',
        'accepted_quantity' => 'decimal:3',
        'rejected_quantity' => 'decimal:3',
    ];

    public function grn()
    {
        return $this->belongsTo(GoodsReceiveNote::class, 'grn_id');
    }

    public function poItem()
    {
        return $this->belongsTo(PurchaseOrderItem::class, 'po_item_id');
    }
}