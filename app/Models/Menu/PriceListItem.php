<?php

namespace App\Models\Menu;

use Illuminate\Database\Eloquent\Model;

class PriceListItem extends Model
{
    protected $fillable = [
        'price_list_id',
        'menu_item_id',
        'price',
    ];

    protected $casts = [
        'price' => 'decimal:2',
    ];

    public function priceList()
    {
        return $this->belongsTo(PriceList::class);
    }

    public function menuItem()
    {
        return $this->belongsTo(MenuItem::class);
    }
}