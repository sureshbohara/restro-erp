<?php

namespace App\Models\Delivery;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\Staff\Staff;
use App\Traits\HasBranch;

class Rider extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'staff_id',
        'name',
        'phone',
        'vehicle_no',
        'status',
    ];

    protected $casts = [
        'status' => 'string',
    ];

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function deliveries(): HasMany
    {
        return $this->hasMany(Delivery::class);
    }
}