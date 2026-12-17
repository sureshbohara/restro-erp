<?php

namespace App\Models\Table;

use Illuminate\Database\Eloquent\Model;

class Section extends Model
{
    protected $fillable = [
        'floor_id',
        'name',
    ];

    public function floor()
    {
        return $this->belongsTo(Floor::class);
    }

    public function tables()
    {
        return $this->hasMany(Table::class)->orderBy('name');
    }
}