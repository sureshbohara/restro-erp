<?php

namespace App\Models\Menu;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasBranch;
use App\Traits\HasStatus;
use App\Traits\HasAudit;

use App\Models\Master\TaxRate;
use App\Models\Recipe\Recipe;
use App\Models\Kitchen\PreparationCounter;

class MenuItem extends Model
{
    use HasFactory, HasBranch, HasStatus, HasAudit, SoftDeletes;

    protected $fillable = [
        'branch_id',
        'menu_category_id',
        'sku',
        'name',
        'description',
        'image',
        'price',
        'cost_price',
        'tax_rate_id',
        'is_veg',
        'is_active',
        'in_stock',
        'preparation_counter_id',
        'prep_time_minutes',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'cost_price' => 'decimal:2',
        'is_veg' => 'boolean',
        'is_active' => 'boolean',
        'in_stock' => 'boolean',
        'prep_time_minutes' => 'integer',
    ];

    public function preparationCounter()
    {
        return $this->belongsTo(PreparationCounter::class);
    }

    public function category()
    {
        return $this->belongsTo(MenuCategory::class, 'menu_category_id');
    }

    public function taxRate()
    {
        return $this->belongsTo(TaxRate::class);
    }

    public function variants()
    {
        return $this->hasMany(MenuItemVariant::class);
    }

    public function modifierGroups()
    {
        return $this->belongsToMany(ModifierGroup::class, 'menu_item_modifier_group');
    }

    public function recipe()
    {
        return $this->hasOne(Recipe::class);
    }

    public function getDisplayName(): string
    {
        return $this->name . ($this->is_veg ? ' 🌱' : ' 🍖');
    }


    public function getImageUrlAttribute(): string
    {
        return $this->image ? asset('storage/' . $this->image) : asset('images/noimage.png');
    }



}