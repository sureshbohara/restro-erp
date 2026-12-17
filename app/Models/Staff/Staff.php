<?php

namespace App\Models\Staff;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasBranch;

class Staff extends Model
{
    use HasFactory, HasBranch, SoftDeletes;

    protected $fillable = [
        'branch_id',
        'user_id',
        'employee_code',
        'name',
        'phone',
        'email',
        'gender',
        'address',
        'designation',
        'joining_date',
        'resign_date',
        'basic_salary',
        'commission_percent',
        'status',
    ];

    protected $casts = [
        'joining_date' => 'date',
        'resign_date' => 'date',
        'basic_salary' => 'decimal:2',
        'commission_percent' => 'decimal:2',
    ];



    public function user()
    {
        return $this->belongsTo(\App\Models\Auth\User::class); 
    }

    public function shifts()
    {
        return $this->hasMany(StaffShift::class);
    }

    public function attendances()
    {
        return $this->hasMany(Attendance::class);
    }

    public function payrolls()
    {
        return $this->hasMany(Payroll::class);
    }

    public function tips()
    {
        return $this->hasMany(Tip::class);
    }

    public function isManager(): bool
    {
        return $this->designation === 'manager';
    }


    protected static function boot()
    {
        parent::boot();
        static::creating(function ($staff) {
            if (empty($staff->employee_code)) {
                $branchPrefix = str_pad($staff->branch_id, 2, '0', STR_PAD_LEFT);
                $randomSuffix = strtoupper(substr(md5(uniqid()), 0, 4));
                $staff->employee_code = "EMP-{$branchPrefix}-{$randomSuffix}";
            }
        });
    }

}