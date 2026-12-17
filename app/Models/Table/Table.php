<?php

namespace App\Models\Table;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasBranch;

class Table extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'floor_id',
        'section_id',
        'name',
        'code',
        'capacity',
        'is_virtual',
        'status',
        'qr_code',
    ];

    protected $casts = [
        'capacity'   => 'integer',
        'is_virtual' => 'boolean',
    ];

    public function floor()
    {
        return $this->belongsTo(Floor::class);
    }

    public function section()
    {
        return $this->belongsTo(Section::class);
    }

    public function reservations()
    {
        return $this->hasMany(Reservation::class);
    }

    public function assignments()
    {
        return $this->hasMany(TableAssignment::class);
    }

 
    public function isAvailable(): bool
    {
        return $this->status === 'available';
    }

    public function isOccupied(): bool
    {
        return $this->status === 'occupied';
    }
}