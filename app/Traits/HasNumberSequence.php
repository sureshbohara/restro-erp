<?php

namespace App\Traits;

use App\Models\Master\NumberSequence;

trait HasNumberSequence
{
    public static function generateNumber(string $sequenceName): string
    {
        $sequence = NumberSequence::where('name', $sequenceName)
            ->where('is_active', true)
            ->lockForUpdate()
            ->firstOrFail();

        $next = $sequence->next_number;
        $sequence->increment('next_number');

        return ($sequence->prefix ?? '')
            . str_pad($next, $sequence->padding, '0', STR_PAD_LEFT)
            . ($sequence->suffix ?? '');
    }
}