<?php

namespace App\Models\Table;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasBranch;
use App\Traits\HasStatus;

class Floor extends Model
{
    use HasBranch, HasStatus;

    protected $fillable = [
        'branch_id',
        'name',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'sort_order' => 'integer',
        'is_active'  => 'boolean',
    ];

    public function sections()
    {
        return $this->hasMany(Section::class)->orderBy('name');
    }

    public function tables()
    {
        return $this->hasMany(Table::class);
    }
}