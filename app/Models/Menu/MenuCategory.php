<?php

namespace App\Models\Menu;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasStatus;

class MenuCategory extends Model
{
    use HasStatus;

    protected $fillable = [
        'branch_id',
        'parent_id',
        'name',
        'image',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'sort_order' => 'integer',
        'is_active' => 'boolean',
    ];

    public function parent()
    {
        return $this->belongsTo(MenuCategory::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(MenuCategory::class, 'parent_id');
    }

    public function items()
    {
        return $this->hasMany(MenuItem::class);
    }

     public function getImageUrlAttribute(): ?string
    {
        return $this->image ? asset('storage/' . $this->image) : null;
    }
    
}