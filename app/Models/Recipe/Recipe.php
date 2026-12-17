<?php

namespace App\Models\Recipe;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

use App\Models\Menu\MenuItem;
use App\Models\Master\Unit;
use App\Models\Auth\User;
use App\Traits\HasStatus;

class Recipe extends Model
{
    use HasStatus;

    protected $fillable = [
        'menu_item_id',
        'name',
        'instructions',
        'yield_quantity',
        'yield_unit_id',
        'total_cost',
        'cost_per_portion',
        'is_active',
        'created_by',
    ];

    protected $casts = [
        'yield_quantity'   => 'decimal:3',
        'total_cost'       => 'decimal:2',
        'cost_per_portion' => 'decimal:2',
        'is_active'        => 'boolean',
    ];

    public function menuItem(): BelongsTo
    {
        return $this->belongsTo(MenuItem::class);
    }

    public function yieldUnit(): BelongsTo
    {
        return $this->belongsTo(Unit::class, 'yield_unit_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function ingredients(): HasMany
    {
        return $this->hasMany(RecipeIngredient::class);
    }

    public function variations(): HasMany
    {
        return $this->hasMany(RecipeVariation::class);
    }

    public function subRecipes(): HasMany
    {
        return $this->hasMany(SubRecipe::class, 'parent_recipe_id');
    }
}