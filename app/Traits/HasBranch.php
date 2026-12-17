<?php

namespace App\Traits;

use App\Models\Branch\Branch;
use Illuminate\Database\Eloquent\Builder;

trait HasBranch
{
    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function scopeForBranch(Builder $query, $branchId): Builder
    {
        return $query->where('branch_id', $branchId);
    }

    public function scopeForCurrentBranch(Builder $query): Builder
    {
        $user = auth()->user();
        if (!$user) return $query;

        $branchId = $user->staff?->branch_id;
        
        if ($branchId) {
            return $query->where('branch_id', $branchId);
        }
        
        return $query;
    }
}