<?php

namespace App\Models\Staff;

use Illuminate\Database\Eloquent\Model;

class Payroll extends Model
{
    protected $fillable = [
        'staff_id',
        'month',
        'basic_salary',
        'allowances',
        'commission',
        'tips',
        'overtime_amount',
        'deductions',
        'net_salary',
        'status',
        'paid_date',
        'working_days',
        'absent_days',
    ];

    protected $casts = [
        'basic_salary' => 'decimal:2',
        'allowances' => 'decimal:2',
        'commission' => 'decimal:2',
        'tips' => 'decimal:2',
        'overtime_amount' => 'decimal:2',
        'deductions' => 'decimal:2',
        'net_salary' => 'decimal:2',
        'paid_date' => 'date',
    ];

    public function staff()
    {
        return $this->belongsTo(Staff::class);
    }

    public function calculateNetSalary(): float
    {
        return ($this->basic_salary + $this->allowances + $this->commission + $this->tips + $this->overtime_amount) - $this->deductions;
    }
}