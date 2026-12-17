<?php

namespace App\Models\Purchase;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Supplier extends Model
{
   
    use HasFactory;
    
    protected $fillable = [
        'name',
        'code',
        'pan_vat_no',
        'contact_person',
        'phone',
        'email',
        'address',
        'bank_name',
        'bank_account',
        'status',

    ];


    protected $casts = [
        'status' => 'boolean',
    ];

    public function purchaseOrders(): HasMany
    {
        return $this->hasMany(PurchaseOrder::class);
    }
}