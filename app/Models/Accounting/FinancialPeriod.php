<?php

namespace App\Models\Accounting;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasBranch;

class FinancialPeriod extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'name',
        'start_date',
        'end_date',
        'status',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    public function isOpen(): bool
    {
        return $this->status === 'open';
    }
}