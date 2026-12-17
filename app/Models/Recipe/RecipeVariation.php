<?php

namespace App\Models\Recipe;

use Illuminate\Database\Eloquent\Model;

class RecipeVariation extends Model
{
    protected $fillable = [
        'recipe_id',
        'name',
        'price_adjustment',
        'cost_adjustment',
    ];

    protected $casts = [
        'price_adjustment' => 'decimal:2',
        'cost_adjustment' => 'decimal:2',
    ];

    public function recipe()
    {
        return $this->belongsTo(Recipe::class);
    }
}