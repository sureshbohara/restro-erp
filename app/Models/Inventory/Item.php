<?php

namespace App\Models\Inventory;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\HasStatus;
use App\Traits\HasAudit;
use App\Traits\HasBranch;
use App\Models\Master\Unit;

class Item extends Model
{
    use HasStatus, HasAudit, HasBranch;

    protected $fillable = [
        'branch_id',
        'sku',
        'name',
        'category',
        'unit_id',
        'reorder_level',
        'max_stock_level',
        'last_purchase_price',
        'average_cost',
        'track_expiry',
        'is_active',
    ];

    protected $casts = [
        'reorder_level'       => 'decimal:3',
        'max_stock_level'     => 'decimal:3',
        'last_purchase_price' => 'decimal:2',
        'average_cost'        => 'decimal:2',
        'track_expiry'        => 'boolean',
        'is_active'           => 'boolean',
    ];

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function batches(): HasMany
    {
        return $this->hasMany(InventoryBatch::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(InventoryTransaction::class);
    }

    public function getCurrentStock(?int $storeId = null): float
    {
        $query = $this->batches();

        if ($storeId !== null) {
            $query->where('store_id', $storeId);
        }

        return (float) $query->sum('quantity');
    }

    public function isLowStock(?int $storeId = null): bool
    {
        $currentStock = $this->getCurrentStock($storeId);
        return $currentStock <= (float) $this->reorder_level;
    }
}