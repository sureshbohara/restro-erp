<?php

namespace App\Models\Inventory;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasBranch;
use App\Models\Auth\User;

class Wastage extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'store_id',
        'item_id',
        'quantity',
        'cost',
        'type',
        'reason',
        'wastage_date',
        'created_by',
    ];

    protected $casts = [
        'quantity'     => 'decimal:3',
        'cost'         => 'decimal:2',
        'wastage_date' => 'date',
    ];

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}