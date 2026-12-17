<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\HasStatus;

class MembershipTier extends Model
{
    use HasStatus;

    protected $fillable = ['name', 'min_spend', 'discount_percent', 'points_multiplier', 'is_active'];

    protected $casts = [
        'min_spend' => 'decimal:2',
        'discount_percent' => 'decimal:2',
        'points_multiplier' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class);
    }
}