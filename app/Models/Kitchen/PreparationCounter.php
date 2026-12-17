<?php

namespace App\Models\Kitchen;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasBranch;
use App\Traits\HasStatus;

class PreparationCounter extends Model
{
    use HasBranch, HasStatus;

    protected $fillable = [
        'branch_id',
        'name',
        'printer_ip',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function kitchenOrders()
    {
        return $this->hasMany(KitchenOrder::class);
    }
}