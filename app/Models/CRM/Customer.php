<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\HasStatus;
use App\Traits\HasBranch;

class Customer extends Model
{
    use HasFactory, HasStatus, HasBranch;

    protected $fillable = [
        'branch_id', 'code', 'name', 'phone', 'email', 'dob', 'anniversary',
        'address', 'gender', 'membership_tier_id', 'loyalty_points',
        'wallet_balance', 'total_spent', 'total_orders', 'segment', 'preferences', 'is_active','notes',
    ];

    protected $casts = [
        'dob' => 'date',
        'anniversary' => 'date',
        'loyalty_points' => 'integer',
        'wallet_balance' => 'decimal:2',
        'total_spent' => 'decimal:2',
        'total_orders' => 'integer',
        'is_active' => 'boolean',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Branch\Branch::class);
    }

    public function membershipTier(): BelongsTo
    {
        return $this->belongsTo(MembershipTier::class);
    }

    public function loyaltyPoints(): HasMany
    {
        return $this->hasMany(LoyaltyPoint::class);
    }

    public function walletTransactions(): HasMany
    {
        return $this->hasMany(WalletTransaction::class);
    }

    public function feedbacks(): HasMany
    {
        return $this->hasMany(CustomerFeedback::class);
    }

    public function isVip(): bool
    {
        return $this->segment === 'vip';
    }
}