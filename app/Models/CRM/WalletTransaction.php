<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasBranch;

class WalletTransaction extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id', 'customer_id', 'type', 'amount', 'balance_after', 'reference_type', 'reference_id', 'remarks',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'balance_after' => 'decimal:2',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}