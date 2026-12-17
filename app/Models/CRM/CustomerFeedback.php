<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasBranch;

class CustomerFeedback extends Model
{
    use HasBranch;

    protected $table = 'customer_feedback';

    protected $fillable = [
        'customer_id', 'order_id', 'branch_id', 'rating', 'comments', 'type', 'status',
    ];

    protected $casts = [
        'rating' => 'integer',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Branch\Branch::class);
    }
}