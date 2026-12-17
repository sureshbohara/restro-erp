<?php

namespace App\Models\Billing;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasBranch;

use App\Models\Order\Order;
use App\Models\CRM\Customer;
use App\Models\Auth\User;

class Invoice extends Model
{
    use HasFactory, HasBranch, SoftDeletes;

    protected $fillable = [
        'branch_id',
        'order_id',
        'customer_id',
        'invoice_no',
        'invoice_date',
        'sub_total',
        'discount_amount',
        'service_charge',
        'vat_amount',
        'round_off',
        'total_amount',
        'paid_amount',
        'balance',
        'status',
        'is_reprinted',
        'reprint_count',
        'created_by',
    ];

    protected $casts = [
        'invoice_date' => 'date',
        'sub_total' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'service_charge' => 'decimal:2',
        'vat_amount' => 'decimal:2',
        'round_off' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'balance' => 'decimal:2',
        'is_reprinted' => 'boolean',
        'reprint_count' => 'integer',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function items()
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function refunds()
    {
        return $this->hasMany(Refund::class);
    }

    public function isFullyPaid(): bool
    {
        return $this->balance <= 0 && $this->status === 'paid';
    }

    public function incrementReprint(): void
    {
        $this->increment('reprint_count');
        $this->update(['is_reprinted' => true]);
    }
}