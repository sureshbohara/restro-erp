<?php

namespace App\Models\Staff;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasBranch;

class Tip extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'staff_id',
        'order_id',
        'amount',
        'payment_method',
        'tip_date',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'tip_date' => 'date',
    ];

    public function staff()
    {
        return $this->belongsTo(Staff::class);
    }


    public function order()
    {
        return $this->belongsTo(\App\Models\Order\Order::class);
    }
}