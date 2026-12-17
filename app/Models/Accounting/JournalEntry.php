<?php

namespace App\Models\Accounting;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasBranch;

class JournalEntry extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'entry_no',
        'entry_date',
        'description',
        'reference_type',
        'reference_id',
        'status',
        'created_by',
    ];

    protected $casts = [
        'entry_date' => 'date',
    ];

    public function lines()
    {
        return $this->hasMany(JournalEntryLine::class);
    }

    public function reference()
    {
        return $this->morphTo();
    }

    public function isBalanced(): bool
    {
        $debits = $this->lines()->sum('debit');
        $credits = $this->lines()->sum('credit');

        return abs($debits - $credits) < 0.01;
    }
}