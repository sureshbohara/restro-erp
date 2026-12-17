<?php

namespace App\Models\Billing;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\HasBranch;
use App\Models\Master\PaymentMethod;
use App\Models\Auth\User;
use App\Models\Order\Order;

class Payment extends Model
{
    use HasFactory;
    use HasBranch;

    protected $fillable = [
        'invoice_id',
        'order_id',
        'branch_id',
        'payment_method_id',
        'payment_no',
        'payment_date',
        'amount',
        'reference_no',
        'gateway',
        'status',
        'remarks',
        'received_by',
    ];

    protected $casts = [
        'payment_date' => 'date',
        'amount'       => 'decimal:2',
    ];

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function paymentMethod(): BelongsTo
    {
        return $this->belongsTo(PaymentMethod::class);
    }

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'received_by');
    }
}