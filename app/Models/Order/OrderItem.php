<?php

namespace App\Models\Order;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

use App\Traits\HasAudit;
use App\Models\Menu\MenuItem;
use App\Models\Menu\MenuItemVariant;
use App\Models\Auth\User;
use App\Models\Kitchen\KitchenOrderItem;

class OrderItem extends Model
{
    use HasFactory;
    use HasAudit;

    protected $fillable = [
        'order_id',
        'menu_item_id',
        'variant_id',
        'quantity',
        'unit_price',
        'total_price',
        'discount',
        'status',
        'tax_amount',
        'notes',
        'is_voided',
        'void_reason',
        'voided_by',
    ];

    protected $casts = [
        'quantity'    => 'decimal:3',
        'unit_price'  => 'decimal:2',
        'total_price' => 'decimal:2',
        'discount'    => 'decimal:2',
        'tax_amount'  => 'decimal:2',
        'is_voided'   => 'boolean',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function menuItem(): BelongsTo
    {
        return $this->belongsTo(MenuItem::class);
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(MenuItemVariant::class, 'variant_id');
    }

    public function modifiers(): HasMany
    {
        return $this->hasMany(OrderItemModifier::class);
    }

    public function kitchenItems(): HasMany
    {
        return $this->hasMany(KitchenOrderItem::class);
    }

    public function voider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'voided_by');
    }

    public function isVoided(): bool
    {
        return (bool) $this->is_voided;
    }

    public function void(string $reason, int $userId): void
    {
        $this->update([
            'is_voided'   => true,
            'status'      => 'voided',
            'void_reason' => $reason,
            'voided_by'   => $userId,
        ]);
    }
}