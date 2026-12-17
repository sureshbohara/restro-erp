<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\HasStatus;

class NumberSequence extends Model
{
    use HasFactory, HasStatus;

    protected $fillable = [
        'name',
        'prefix',
        'suffix',
        'next_number',
        'padding',
        'is_active',
    ];

    protected $casts = [
        'next_number' => 'integer',
        'padding' => 'integer',
        'is_active' => 'boolean',
    ];

    public function generateNext(): string
    {
        $next = $this->next_number;
        $this->increment('next_number');

        return ($this->prefix ?? '')
            . str_pad($next, $this->padding, '0', STR_PAD_LEFT)
            . ($this->suffix ?? '');
    }

    public function previewNext(): string
    {
        return ($this->prefix ?? '')
            . str_pad($this->next_number, $this->padding, '0', STR_PAD_LEFT)
            . ($this->suffix ?? '');
    }
}