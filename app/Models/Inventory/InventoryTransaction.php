<?php

namespace App\Models\Inventory;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use App\Traits\HasBranch;
use App\Models\Auth\User;

class InventoryTransaction extends Model
{
    use HasBranch;

    protected $fillable = [
        'transaction_no',
        'branch_id',
        'store_id',
        'item_id',
        'type',
        'quantity',
        'unit_cost',
        'total_cost',
        'reference_type',
        'reference_id',
        'transaction_date',
        'remarks',
        'created_by',
    ];

    protected $casts = [
        'quantity'         => 'decimal:3',
        'unit_cost'        => 'decimal:2',
        'total_cost'       => 'decimal:2',
        'transaction_date' => 'date',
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

    public function reference(): MorphTo
    {
        return $this->morphTo();
    }
}