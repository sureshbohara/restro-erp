<?php

namespace App\Models\Menu;

use Illuminate\Database\Eloquent\Model;

class ComboMealItem extends Model
{
    protected $fillable = [
        'combo_meal_id',
        'menu_item_id',
        'quantity',
        'image',
    ];

    protected $casts = [
        'quantity' => 'decimal:3',
    ];

    public function comboMeal()
    {
        return $this->belongsTo(ComboMeal::class);
    }

    public function menuItem()
    {
        return $this->belongsTo(MenuItem::class);
    }
}