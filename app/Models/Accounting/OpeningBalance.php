<?php

namespace App\Models\Accounting;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use App\Traits\HasBranch;

class OpeningBalance extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'party_type',
        'party_id',
        'account_id',
        'amount',
        'type',
        'as_of_date',
        'remarks',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'as_of_date' => 'date',
    ];

    public function party(): MorphTo
    {
        return $this->morphTo(
            __FUNCTION__,
            'party_type',
            'party_id'
        );
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'account_id');
    }
}
