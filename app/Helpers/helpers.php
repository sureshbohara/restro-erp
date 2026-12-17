<?php

use Illuminate\Support\Facades\Cache;
use App\Models\Master\Setting;


if (!function_exists('format_money')) {
    function format_money(float|int $amount, string $currency = 'NPR'): string
    {
        $symbol = strtoupper($currency) === 'NPR' ? 'Rs. ' : '$ ';
        return $symbol . number_format((float) $amount, 2, '.', ',');
    }
}

if (!function_exists('format_date')) {
    function format_date(string|\DateTime $date, string $format = 'd M, Y h:i A'): string
    {
        return \Carbon\Carbon::parse($date)->format($format);
    }
}


if (!function_exists('has_permission')) {
    function has_permission(string $permission, ?int $branchId = null): bool
    {
        $user = auth()->user();
        if (!$user) {
            return false;
        }
        
        $targetBranch = $branchId ?? $user->staff?->branch_id;
        
        return $user->hasPermission($permission, $targetBranch);
    }
}


if (!function_exists('setting')) {
    function setting(string $key, mixed $default = null): mixed
    {
        return Cache::remember("setting_{$key}", 3600, function () use ($key, $default) {
            $setting = Setting::where('key', $key)->first();
            return $setting ? $setting->value : $default;
        });
    }
}