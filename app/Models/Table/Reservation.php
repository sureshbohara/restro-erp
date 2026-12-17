<?php

namespace App\Models\Table;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasBranch;
use App\Traits\HasAudit;

class Reservation extends Model
{
    use HasBranch, HasAudit;

    protected $fillable = [
        'branch_id',
        'table_id',
        'customer_id',
        'customer_name',
        'phone',
        'guests',
        'reservation_date',
        'reservation_time',
        'status',
        'notes',
    ];

    protected $casts = [
        'reservation_date' => 'date',
        'guests'           => 'integer',
    ];

    public function table()
    {
        return $this->belongsTo(Table::class);
    }

    public function customer()
    {
        return $this->belongsTo(\App\Models\CRM\Customer::class);
    }
}