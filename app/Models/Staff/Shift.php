<?php

namespace App\Models\Staff;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasBranch;

class Shift extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'name',
        'start_time',
        'end_time',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function staffShifts()
    {
        return $this->hasMany(StaffShift::class);
    }
}