<?php

namespace App\Models\Table;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasAudit;

class TableAssignment extends Model
{
    use HasAudit;

    protected $fillable = [
        'table_id',
        'staff_id',
        'assigned_date',
    ];

    protected $casts = [
        'assigned_date' => 'date',
    ];

    public function table()
    {
        return $this->belongsTo(Table::class);
    }

    public function staff()
    {
        return $this->belongsTo(\App\Models\Staff\Staff::class);
    }
}