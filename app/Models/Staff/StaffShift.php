<?php

namespace App\Models\Staff;

use Illuminate\Database\Eloquent\Model;

class StaffShift extends Model
{
    protected $fillable = [
        'staff_id',
        'shift_id',
        'shift_date',
        'status',
    ];

    protected $casts = [
        'shift_date' => 'date',
    ];

    public function staff()
    {
        return $this->belongsTo(Staff::class);
    }

    public function shift()
    {
        return $this->belongsTo(Shift::class);
    }
}