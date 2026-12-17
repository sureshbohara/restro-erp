<?php

namespace App\Models\Purchase;

use Illuminate\Database\Eloquent\Model;
use App\Models\Branch\Branch;
use App\Models\Auth\User;

class PurchaseOrder extends Model
{
    protected $fillable = [
        'po_number',
        'branch_id',
        'supplier_id',
        'order_date',
        'expected_delivery_date',
        'sub_total',
        'vat_amount',
        'discount',
        'total_amount',
        'status',
        'approved_by',
    ];

    protected $casts = [
        'order_date' => 'date',
        'expected_delivery_date' => 'date',
        'sub_total' => 'decimal:2',
        'vat_amount' => 'decimal:2',
        'discount' => 'decimal:2',
        'total_amount' => 'decimal:2',
    ];

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function items()
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    public function grns()
    {
        return $this->hasMany(GoodsReceiveNote::class);
    }
}