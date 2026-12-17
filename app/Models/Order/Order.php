<?php

namespace App\Models\Order;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\HasBranch;
use App\Traits\HasAudit;
use App\Traits\CalculatesTotals;

use App\Models\CRM\Customer;
use App\Models\Staff\Staff;
use App\Models\Table\Table;
use App\Models\Auth\User;
use App\Models\Billing\Payment;
use App\Models\Billing\Invoice;
use App\Models\Kitchen\KitchenOrder;
use App\Models\Delivery\Delivery;

class Order extends Model
{
    use HasFactory;
    use HasBranch;
    use HasAudit;
    use CalculatesTotals;
    use SoftDeletes;

    protected $fillable = [
        'order_no',
        'branch_id',
        'customer_id',
        'table_id',
        'waiter_id',
        'order_type',
        'status',
        'payment_status',
        'guest_count',
        'order_notes',
        'sub_total',
        'discount_amount',
        'service_charge',
        'vat_amount',
        'total_amount',
        'paid_amount',
        'balance',
        'payment_method',
        'payment_reference',
        'cancellation_reason',
        'cancelled_by',
        'confirmed_at',
        'served_at',
        'billed_at',
        'paid_at',
        'cancelled_at',
        'created_by',
    ];

    protected $casts = [
        'guest_count'     => 'integer',
        'sub_total'       => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'service_charge'  => 'decimal:2',
        'vat_amount'      => 'decimal:2',
        'total_amount'    => 'decimal:2',
        'paid_amount'     => 'decimal:2',
        'balance'         => 'decimal:2',
        'confirmed_at'    => 'datetime',
        'served_at'       => 'datetime',
        'billed_at'       => 'datetime',
        'paid_at'         => 'datetime',
        'cancelled_at'    => 'datetime',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function table(): BelongsTo
    {
        return $this->belongsTo(Table::class);
    }

    public function waiter(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'waiter_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function canceller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cancelled_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function transfers(): HasMany
    {
        return $this->hasMany(OrderTransfer::class, 'from_order_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function invoice(): HasOne
    {
        return $this->hasOne(Invoice::class);
    }

    public function kitchenOrders(): HasMany
    {
        return $this->hasMany(KitchenOrder::class);
    }


    public function delivery(): HasOne
    {
        return $this->hasOne(Delivery::class);
    }

    public function scopeOpen($query)
    {
        return $query->whereIn('status', [
            'draft',
            'hold',
            'confirmed',
            'in_kitchen',
            'ready',
            'served',
            'billed',
        ]);
    }

    public function scopeToday($query)
    {
        return $query->whereDate('created_at', today());
    }

    public function isPaid(): bool
    {
        return $this->payment_status === 'paid';
    }

    public function isCancelled(): bool
    {
        return $this->status === 'cancelled';
    }

    public function canBeEdited(): bool
    {
        return in_array($this->status, ['draft', 'hold']);
    }

    public function canBeCancelled(): bool
    {
        return !in_array($this->status, ['paid', 'cancelled']);
    }

    public function hasDelivery(): bool
    {
        return $this->relationLoaded('delivery')
            ? !is_null($this->delivery)
            : $this->delivery()->exists();
    }

    public function markConfirmed(): void
    {
        $this->update([
            'status'       => 'confirmed',
            'confirmed_at' => now(),
        ]);
    }

    public function markPaid(?string $method = null, ?string $reference = null): void
    {
        $this->update([
            'payment_status'    => 'paid',
            'paid_amount'       => $this->total_amount,
            'balance'           => 0,
            'payment_method'    => $method    ?? $this->payment_method,
            'payment_reference' => $reference ?? $this->payment_reference,
            'paid_at'           => now(),
        ]);
    }

    public static function generateOrderNo(int $branchId): string
    {
        $date = now()->format('Ymd');

        $lastOrder = self::query()
            ->where('branch_id', $branchId)
            ->whereDate('created_at', today())
            ->orderByDesc('id')
            ->first();

        $sequence = $lastOrder
            ? ((int) substr($lastOrder->order_no, -4)) + 1
            : 1;

        return 'ORD-' . $date . '-' . str_pad($sequence, 4, '0', STR_PAD_LEFT);
    }
}