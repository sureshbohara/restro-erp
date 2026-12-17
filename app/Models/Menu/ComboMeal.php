<?php

namespace App\Models\Menu;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasStatus;

class ComboMeal extends Model
{
    use HasStatus;

    protected $fillable = [
        'branch_id',
        'name',
        'combo_price',
        'is_active',
    ];

    protected $casts = [
        'combo_price' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function items()
    {
        return $this->hasMany(ComboMealItem::class);
    }
}