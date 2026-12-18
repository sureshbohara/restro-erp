<?php

namespace App\Models\Accounting;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasStatus;

class BankAccount extends Model
{
    use HasStatus;

    protected $fillable = [
        'account_id',
        'bank_name',
        'account_number',
        'branch_name',
        'account_holder_name',
        'swift_code',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'account_id');
    }
}