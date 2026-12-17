<?php

namespace App\Models\Kitchen;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

use App\Traits\HasBranch;
use App\Models\Order\Order;
use Carbon\Carbon;

class KitchenOrder extends Model
{
    use HasFactory;
    use HasBranch;

    protected $fillable = [
        'kot_no',
        'order_id',
        'preparation_counter_id',
        'status',
        'priority',
        'started_at',
        'ready_at',
        'served_at',
        'estimated_minutes',
        'notes',
    ];

    protected $casts = [
        'started_at'        => 'datetime',
        'ready_at'          => 'datetime',
        'served_at'         => 'datetime',
        'priority'          => 'integer',
        'estimated_minutes' => 'integer',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function counter(): BelongsTo
    {
        return $this->belongsTo(PreparationCounter::class, 'preparation_counter_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(KitchenOrderItem::class);
    }

    public function getElapsedMinutesAttribute(): int
    {
        $startTime = $this->started_at ?? $this->created_at;
        return Carbon::parse($startTime)->diffInMinutes(now());
    }

    public function isOverdue(): bool
    {
        return $this->getElapsedMinutesAttribute() > $this->estimated_minutes;
    }

    public function scopeActive($query)
    {
        return $query->whereIn('status', ['pending', 'preparing', 'ready']);
    }
}