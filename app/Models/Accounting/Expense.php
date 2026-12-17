<?php

namespace App\Models\Accounting;

use Illuminate\Database\Eloquent\Model;
use App\Models\Master\PaymentMethod;
use App\Traits\HasBranch;

class Expense extends Model
{
    use HasBranch;

    protected $fillable = [
        'branch_id',
        'expense_category_id',
        'account_id',
        'expense_no',
        'expense_date',
        'amount',
        'payment_method_id',
        'description',
        'status',
    ];

    protected $casts = [
        'expense_date' => 'date',
        'amount' => 'decimal:2',
    ];

    public function category()
    {
        return $this->belongsTo(ExpenseCategory::class, 'expense_category_id');
    }

    public function account()
    {
        return $this->belongsTo(Account::class);
    }

    public function paymentMethod()
    {
        return $this->belongsTo(PaymentMethod::class);
    }
}