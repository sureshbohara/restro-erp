<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\HasStatus;

class TaxRate extends Model
{
    use HasFactory, HasStatus;

    protected $fillable = [
        'name',
        'rate',
        'type',
        'is_active',
    ];

    protected $casts = [
        'rate' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function scopeType($query, string $type)
    {
        return $query->where('type', $type);
    }

    public function scopeVat($query)
    {
        return $query->where('type', 'vat');
    }

    public function scopeServiceCharge($query)
    {
        return $query->where('type', 'service_charge');
    }
}