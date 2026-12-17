<?php

namespace App\Models\Recipe;

use Illuminate\Database\Eloquent\Model;

class SubRecipe extends Model
{
    protected $fillable = [
        'parent_recipe_id',
        'child_recipe_id',
        'quantity',
    ];

    protected $casts = [
        'quantity' => 'decimal:3',
    ];

 
    public function parentRecipe()
    {
        return $this->belongsTo(Recipe::class, 'parent_recipe_id');
    }


    public function childRecipe()
    {
        return $this->belongsTo(Recipe::class, 'child_recipe_id');
    }
}