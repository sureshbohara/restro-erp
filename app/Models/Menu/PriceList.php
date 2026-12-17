<?php

namespace App\Models\Menu;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasStatus;

class PriceList extends Model
{
    use HasStatus;

    protected $fillable = [
        'branch_id',
        'name',
        'type',
        'start_time',
        'end_time',
        'valid_from',
        'valid_to',
        'is_active',
    ];

    protected $casts = [
        'valid_from' => 'date',
        'valid_to' => 'date',
        'is_active' => 'boolean',
    ];

    public function items()
    {
        return $this->hasMany(PriceListItem::class);
    }
}