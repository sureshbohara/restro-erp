<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Currency extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'symbol',
        'exchange_rate',
        'is_base',
    ];

    protected $casts = [
        'exchange_rate' => 'decimal:6',
        'is_base' => 'boolean',
    ];

    public function scopeBase($query)
    {
        return $query->where('is_base', true);
    }

    public function scopeActive($query)
    {
        return $query->where('is_base', true);
    }

    public static function getBaseCurrency(): ?self
    {
        return static::base()->first();
    }

    public function convertToBase(float $amount): float
    {
        $base = static::getBaseCurrency();
        
        if (!$base || $this->is_base) {
            return $amount;
        }

        return $amount / $this->exchange_rate;
    }

    public function convertFromBase(float $amount): float
    {
        $base = static::getBaseCurrency();
        
        if (!$base || $this->is_base) {
            return $amount;
        }

        return $amount * $this->exchange_rate;
    }
}