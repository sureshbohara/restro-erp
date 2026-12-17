<?php

namespace App\Services\Master;

use App\Models\Master\Setting;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class SettingService
{
    public function getAllGrouped()
    {
        return Setting::orderBy('group')
            ->orderBy('key')
            ->get()
            ->groupBy('group')
            ->map(function ($items) {
                return $items->map(function ($setting) {
                    return [
                        'key'         => $setting->key,
                        'value'       => $setting->value,
                        'group'       => $setting->group,
                        'type'        => $this->guessType($setting->key, $setting->value),
                        'description' => $this->getDescription($setting->key),
                    ];
                })->values();
            });
    }

    public function updateSettings(array $settings, $logo = null, $favicon = null)
    {
        DB::transaction(function () use ($settings, $logo, $favicon) {
            // Handle logo upload
            if ($logo) {
                $oldLogo = Setting::where('key', 'company_logo')->value('value');
                $logoPath = $logo->store('settings/logos', 'public');
                $settings['general']['company_logo'] = $logoPath;

                if ($oldLogo && Storage::disk('public')->exists($oldLogo)) {
                    Storage::disk('public')->delete($oldLogo);
                }
            }

            // Handle favicon upload
            if ($favicon) {
                $oldFavicon = Setting::where('key', 'company_favicon')->value('value');
                $faviconPath = $favicon->store('settings/favicons', 'public');
                $settings['general']['company_favicon'] = $faviconPath;

                if ($oldFavicon && Storage::disk('public')->exists($oldFavicon)) {
                    Storage::disk('public')->delete($oldFavicon);
                }
            }

            // Save all settings
            foreach ($settings as $group => $items) {
                foreach ($items as $key => $value) {
                    Setting::updateOrCreate(
                        ['key' => $key],
                        ['value' => $value, 'group' => $group]
                    );
                }
            }
        });
    }

    public function getAssetUrl(string $key): ?string
    {
        $path = Setting::where('key', $key)->value('value');
        return $path ? asset($path) : null;
    }

    private function guessType(string $key, ?string $value): string
    {
        $boolKeys = [
            'pos_enable_tips', 'pos_auto_print_receipt', 'pos_allow_discount',
            'pos_require_manager_void', 'kitchen_auto_accept', 'kitchen_sound_alert',
            'loyalty_enabled', 'sms_enabled', 'email_enabled', 'vat_registered',
        ];

        if (in_array($key, $boolKeys)) return 'bool';
        if (is_numeric($value) && str_contains($value, '.')) return 'float';
        if (is_numeric($value) && strlen($value) <= 6) return 'int';
        if (str_starts_with($value, '{') || str_starts_with($value, '[')) return 'json';
        return 'text';
    }

    private function getDescription(string $key): string
    {
        $descriptions = [
            'company_name'              => 'Your business name displayed on receipts and invoices.',
            'company_email'             => 'Primary contact email for notifications.',
            'company_phone'             => 'Business phone number.',
            'company_address'           => 'Full business address.',
            'default_currency'          => 'Default currency for transactions.',
            'default_language'          => 'Default UI language.',
            'pos_enable_tips'           => 'Allow customers to add tips during checkout.',
            'pos_default_tip_percent'   => 'Default tip percentage shown to customers.',
            'pos_auto_print_receipt'    => 'Automatically print receipt after payment.',
            'pos_allow_discount'        => 'Allow cashiers to apply discounts.',
            'pos_require_manager_void'  => 'Require manager approval to void orders.',
            'pos_round_off'             => 'Round-off value for cash transactions.',
            'kitchen_auto_accept'       => 'Automatically accept new kitchen orders.',
            'kitchen_default_prep_time' => 'Default preparation time in minutes.',
            'kitchen_sound_alert'       => 'Play sound alert for new orders.',
            'loyalty_enabled'           => 'Enable customer loyalty program.',
            'loyalty_points_per_100'    => 'Points earned per Rs. 100 spent.',
            'loyalty_point_value'       => 'Value of 1 loyalty point in Rs.',
            'loyalty_expiry_days'       => 'Days before loyalty points expire.',
            'sms_enabled'               => 'Enable SMS notifications.',
            'email_enabled'             => 'Enable email notifications.',
            'fiscal_year_start'         => 'Start date of fiscal year (MM-DD).',
            'vat_registered'            => 'Is the business VAT registered?',
            'pan_number'                => 'Permanent Account Number for tax purposes.',
        ];

        return $descriptions[$key] ?? '';
    }
}