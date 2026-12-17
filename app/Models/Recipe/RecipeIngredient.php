<?php

namespace App\Models\Recipe;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Models\Inventory\Item;
use App\Models\Master\Unit;

class RecipeIngredient extends Model
{
    protected $fillable = [
        'recipe_id',
        'item_id',
        'quantity',
        'unit_id',
        'unit_cost',
        'total_cost',
        'wastage_percent',
        'notes',
    ];

    protected $casts = [
        'quantity'        => 'decimal:3',
        'unit_cost'       => 'decimal:2',
        'total_cost'      => 'decimal:2',
        'wastage_percent' => 'decimal:2',
    ];

    public function recipe(): BelongsTo
    {
        return $this->belongsTo(Recipe::class);
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }
}