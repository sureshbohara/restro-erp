<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\HasStatus;

class PaymentMethod extends Model
{
    use HasFactory, HasStatus;

    protected $fillable = [
        'code',
        'name',
        'requires_reference',
        'is_active',
    ];

    protected $casts = [
        'requires_reference' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function scopeCode($query, string $code)
    {
        return $query->where('code', $code);
    }

    public function scopeCash($query)
    {
        return $query->where('code', 'cash');
    }

    public function scopeDigital($query)
    {
        return $query->whereIn('code', ['card', 'fonepay', 'nepalpay', 'qr']);
    }
}