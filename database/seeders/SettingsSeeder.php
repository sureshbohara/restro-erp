<?php

namespace Database\Seeders;

use App\Models\Master\Setting;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            // ═══════════════════════════════════════════
            // 🏢 GENERAL & BRANDING
            // ═══════════════════════════════════════════
            ['key' => 'company_name',       'value' => 'Restro Nepal POS',   'group' => 'general'],
            ['key' => 'company_logo',       'value' => '',    'group' => 'general'],
            ['key' => 'company_favicon',    'value' => '', 'group' => 'general'],
            ['key' => 'company_email',      'value' => 'info@restronepal.com', 'group' => 'general'],
            ['key' => 'company_phone',      'value' => '+977-1-4444444',     'group' => 'general'],
            ['key' => 'company_mobile',     'value' => '+977-9801234567',    'group' => 'general'],
            ['key' => 'company_website',    'value' => 'https://restronepal.com', 'group' => 'general'],
            ['key' => 'company_address',    'value' => 'Kathmandu, Nepal',   'group' => 'general'],
            ['key' => 'company_pan',        'value' => '301234567',          'group' => 'general'],
            ['key' => 'company_registration', 'value' => '12345/078/079',    'group' => 'general'],
            ['key' => 'default_currency',   'value' => 'NPR',                'group' => 'general'],
            ['key' => 'default_timezone',   'value' => 'Asia/Kathmandu',     'group' => 'general'],
            ['key' => 'default_language',   'value' => 'ne',                 'group' => 'general'],
            ['key' => 'date_format',        'value' => 'YYYY-MM-DD',         'group' => 'general'],
            ['key' => 'time_format',        'value' => '24h',                'group' => 'general'],
            ['key' => 'receipt_footer',     'value' => 'Thank you for visiting! Please come again.', 'group' => 'general'],
            ['key' => 'receipt_header',     'value' => 'Welcome to Restro Nepal', 'group' => 'general'],

            // ═══════════════════════════════════════════
            // 💳 POS SETTINGS
            // ═══════════════════════════════════════════
            ['key' => 'pos_enable_tips',              'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_default_tip_percent',      'value' => '10',   'group' => 'pos'],
            ['key' => 'pos_tip_suggestions',          'value' => '10,15,20', 'group' => 'pos'],
            ['key' => 'pos_auto_print_receipt',       'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_allow_discount',           'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_max_discount_percent',     'value' => '20',   'group' => 'pos'],
            ['key' => 'pos_require_manager_void',     'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_round_off',                'value' => '0.50', 'group' => 'pos'],
            ['key' => 'pos_default_payment_method',   'value' => 'cash', 'group' => 'pos'],
            ['key' => 'pos_auto_calculate_change',    'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_show_customer_screen',     'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_enable_hold_order',        'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_enable_split_bill',        'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_enable_merge_table',       'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_order_timeout_minutes',    'value' => '30',   'group' => 'pos'],
            ['key' => 'pos_receipt_paper_width',      'value' => '80',   'group' => 'pos'],
            ['key' => 'pos_show_tax_breakdown',       'value' => '1',    'group' => 'pos'],
            ['key' => 'pos_enable_negative_stock',    'value' => '0',    'group' => 'pos'],
            ['key' => 'pos_low_stock_threshold',      'value' => '10',   'group' => 'pos'],

            // ═══════════════════════════════════════════
            // 🍳 KITCHEN SETTINGS
            // ═══════════════════════════════════════════
            ['key' => 'kitchen_auto_accept',          'value' => '0',    'group' => 'kitchen'],
            ['key' => 'kitchen_default_prep_time',    'value' => '15',   'group' => 'kitchen'],
            ['key' => 'kitchen_sound_alert',          'value' => '1',    'group' => 'kitchen'],
            ['key' => 'kitchen_display_columns',      'value' => '3',    'group' => 'kitchen'],
            ['key' => 'kitchen_auto_print_kot',       'value' => '1',    'group' => 'kitchen'],
            ['key' => 'kitchen_show_order_time',      'value' => '1',    'group' => 'kitchen'],
            ['key' => 'kitchen_color_code_by_time',   'value' => '1',    'group' => 'kitchen'],
            ['key' => 'kitchen_warning_time_minutes', 'value' => '20',   'group' => 'kitchen'],
            ['key' => 'kitchen_critical_time_minutes','value' => '30',   'group' => 'kitchen'],
            ['key' => 'kitchen_enable_course_separation', 'value' => '1', 'group' => 'kitchen'],
            ['key' => 'kitchen_course_names',         'value' => 'Appetizer,Main Course,Dessert,Beverage', 'group' => 'kitchen'],

            // ═══════════════════════════════════════════
            // 🎁 LOYALTY & REWARDS
            // ═══════════════════════════════════════════
            ['key' => 'loyalty_enabled',              'value' => '1',    'group' => 'loyalty'],
            ['key' => 'loyalty_points_per_100',       'value' => '1',    'group' => 'loyalty'],
            ['key' => 'loyalty_point_value',          'value' => '1',    'group' => 'loyalty'],
            ['key' => 'loyalty_expiry_days',          'value' => '365',  'group' => 'loyalty'],
            ['key' => 'loyalty_min_points_redeem',    'value' => '100',  'group' => 'loyalty'],
            ['key' => 'loyalty_birthday_bonus',       'value' => '50',   'group' => 'loyalty'],
            ['key' => 'loyalty_referral_bonus',       'value' => '200',  'group' => 'loyalty'],
            ['key' => 'loyalty_tier_bronze_min',      'value' => '0',    'group' => 'loyalty'],
            ['key' => 'loyalty_tier_silver_min',      'value' => '1000', 'group' => 'loyalty'],
            ['key' => 'loyalty_tier_gold_min',        'value' => '5000', 'group' => 'loyalty'],
            ['key' => 'loyalty_tier_platinum_min',    'value' => '10000','group' => 'loyalty'],
            ['key' => 'loyalty_send_sms_on_earn',     'value' => '1',    'group' => 'loyalty'],
            ['key' => 'loyalty_send_sms_on_redeem',   'value' => '1',    'group' => 'loyalty'],

            // ═══════════════════════════════════════════
            // 🔔 NOTIFICATION SETTINGS
            // ═══════════════════════════════════════════
            ['key' => 'sms_enabled',                  'value' => '0',    'group' => 'notification'],
            ['key' => 'sms_provider',                 'value' => 'sparrow', 'group' => 'notification'],
            ['key' => 'sms_api_key',                  'value' => '',     'group' => 'notification'],
            ['key' => 'sms_sender_id',                'value' => 'RestroNepal', 'group' => 'notification'],
            ['key' => 'email_enabled',                'value' => '1',    'group' => 'notification'],
            ['key' => 'email_driver',                 'value' => 'smtp', 'group' => 'notification'],
            ['key' => 'email_host',                   'value' => 'smtp.gmail.com', 'group' => 'notification'],
            ['key' => 'email_port',                   'value' => '587',  'group' => 'notification'],
            ['key' => 'email_username',               'value' => '',     'group' => 'notification'],
            ['key' => 'email_password',               'value' => '',     'group' => 'notification'],
            ['key' => 'email_from_address',           'value' => 'noreply@restronepal.com', 'group' => 'notification'],
            ['key' => 'email_from_name',              'value' => 'Restro Nepal', 'group' => 'notification'],
            ['key' => 'notify_order_received',        'value' => '1',    'group' => 'notification'],
            ['key' => 'notify_order_ready',           'value' => '1',    'group' => 'notification'],
            ['key' => 'notify_low_stock',             'value' => '1',    'group' => 'notification'],
            ['key' => 'notify_daily_report',          'value' => '1',    'group' => 'notification'],
            ['key' => 'notify_daily_report_email',    'value' => 'admin@restronepal.com', 'group' => 'notification'],
            ['key' => 'notify_reservation_confirm',   'value' => '1',    'group' => 'notification'],
            ['key' => 'notify_reservation_reminder',  'value' => '1',    'group' => 'notification'],
            ['key' => 'notify_reservation_reminder_hours', 'value' => '2', 'group' => 'notification'],

            // ═══════════════════════════════════════════
            // 📊 ACCOUNTING & TAX
            // ═══════════════════════════════════════════
            ['key' => 'fiscal_year_start',            'value' => '01-01',    'group' => 'accounting'],
            ['key' => 'vat_registered',               'value' => '1',        'group' => 'accounting'],
            ['key' => 'pan_number',                   'value' => '301234567','group' => 'accounting'],
            ['key' => 'vat_number',                   'value' => '',         'group' => 'accounting'],
            ['key' => 'default_vat_rate',             'value' => '13',       'group' => 'accounting'],
            ['key' => 'service_charge_rate',          'value' => '10',       'group' => 'accounting'],
            ['key' => 'enable_service_charge',        'value' => '1',        'group' => 'accounting'],
            ['key' => 'round_off_method',             'value' => 'nearest',  'group' => 'accounting'],
            ['key' => 'invoice_prefix',               'value' => 'INV',      'group' => 'accounting'],
            ['key' => 'invoice_start_number',         'value' => '1000',     'group' => 'accounting'],
            ['key' => 'credit_note_prefix',           'value' => 'CN',       'group' => 'accounting'],
            ['key' => 'enable_multi_currency',        'value' => '0',        'group' => 'accounting'],
            ['key' => 'base_currency',                'value' => 'NPR',      'group' => 'accounting'],
            ['key' => 'tax_calculation_method',       'value' => 'inclusive','group' => 'accounting'],
            ['key' => 'enable_discount_accounting',   'value' => '1',        'group' => 'accounting'],
            ['key' => 'discount_account_code',        'value' => '5200',     'group' => 'accounting'],
            ['key' => 'vat_account_code',             'value' => '2100',     'group' => 'accounting'],
            ['key' => 'sales_account_code',           'value' => '4000',     'group' => 'accounting'],

            // ═══════════════════════════════════════════
            // 🔒 SECURITY & ACCESS
            // ═══════════════════════════════════════════
            ['key' => 'security_password_min_length', 'value' => '8',      'group' => 'security'],
            ['key' => 'security_require_uppercase',   'value' => '1',      'group' => 'security'],
            ['key' => 'security_require_number',      'value' => '1',      'group' => 'security'],
            ['key' => 'security_require_special',     'value' => '0',      'group' => 'security'],
            ['key' => 'security_password_expiry_days','value' => '90',     'group' => 'security'],
            ['key' => 'security_max_login_attempts',  'value' => '5',      'group' => 'security'],
            ['key' => 'security_lockout_minutes',     'value' => '15',     'group' => 'security'],
            ['key' => 'security_session_timeout',     'value' => '120',    'group' => 'security'],
            ['key' => 'security_enable_2fa',          'value' => '0',      'group' => 'security'],
            ['key' => 'security_ip_whitelist_enabled','value' => '0',      'group' => 'security'],
            ['key' => 'security_allowed_ips',         'value' => '',       'group' => 'security'],
            ['key' => 'security_enable_audit_log',    'value' => '1',      'group' => 'security'],
            ['key' => 'security_audit_log_retention_days', 'value' => '365', 'group' => 'security'],

            // ═══════════════════════════════════════════
            // 🚚 DELIVERY SETTINGS
            // ═══════════════════════════════════════════
            ['key' => 'delivery_enabled',             'value' => '1',      'group' => 'delivery'],
            ['key' => 'delivery_default_fee',         'value' => '100',    'group' => 'delivery'],
            ['key' => 'delivery_free_above_amount',   'value' => '1000',   'group' => 'delivery'],
            ['key' => 'delivery_max_distance_km',     'value' => '10',     'group' => 'delivery'],
            ['key' => 'delivery_fee_per_km',          'value' => '20',     'group' => 'delivery'],
            ['key' => 'delivery_estimated_time_min',  'value' => '30',     'group' => 'delivery'],
            ['key' => 'delivery_enable_tracking',     'value' => '1',      'group' => 'delivery'],
            ['key' => 'delivery_partner_commission',  'value' => '15',     'group' => 'delivery'],
            ['key' => 'delivery_allow_cod',           'value' => '1',      'group' => 'delivery'],
            ['key' => 'delivery_allow_online_payment','value' => '1',      'group' => 'delivery'],

            // ═══════════════════════════════════════════
            // 📱 ONLINE ORDER (QR / WEB)
            // ═══════════════════════════════════════════
            ['key' => 'online_order_enabled',         'value' => '1',      'group' => 'online'],
            ['key' => 'online_order_min_amount',      'value' => '200',    'group' => 'online'],
            ['key' => 'online_order_prep_time_min',   'value' => '20',     'group' => 'online'],
            ['key' => 'online_order_max_items',       'value' => '50',     'group' => 'online'],
            ['key' => 'online_enable_guest_checkout', 'value' => '1',      'group' => 'online'],
            ['key' => 'online_require_phone',         'value' => '1',      'group' => 'online'],
            ['key' => 'online_enable_special_instructions', 'value' => '1','group' => 'online'],
            ['key' => 'online_qr_table_order_enabled','value' => '1',      'group' => 'online'],
            ['key' => 'online_qr_menu_language',      'value' => 'ne,en',  'group' => 'online'],

            // ═══════════════════════════════════════════
            // 📦 INVENTORY SETTINGS
            // ═══════════════════════════════════════════
            ['key' => 'inventory_enable_batch',       'value' => '1',      'group' => 'inventory'],
            ['key' => 'inventory_enable_expiry',      'value' => '1',      'group' => 'inventory'],
            ['key' => 'inventory_expiry_alert_days',  'value' => '7',      'group' => 'inventory'],
            ['key' => 'inventory_fifo_method',        'value' => '1',      'group' => 'inventory'],
            ['key' => 'inventory_auto_reorder',       'value' => '0',      'group' => 'inventory'],
            ['key' => 'inventory_reorder_email',      'value' => '1',      'group' => 'inventory'],
            ['key' => 'inventory_wastage_tracking',   'value' => '1',      'group' => 'inventory'],
            ['key' => 'inventory_allow_negative_stock','value' => '0',     'group' => 'inventory'],
            ['key' => 'inventory_costing_method',     'value' => 'fifo',   'group' => 'inventory'],
            ['key' => 'inventory_stock_count_frequency','value' => 'weekly','group' => 'inventory'],

            // ═══════════════════════════════════════════
            // 👥 STAFF & HR SETTINGS
            // ═══════════════════════════════════════════
            ['key' => 'staff_enable_shift',           'value' => '1',      'group' => 'staff'],
            ['key' => 'staff_default_shift_hours',    'value' => '8',      'group' => 'staff'],
            ['key' => 'staff_overtime_rate',          'value' => '1.5',    'group' => 'staff'],
            ['key' => 'staff_enable_attendance',      'value' => '1',      'group' => 'staff'],
            ['key' => 'staff_late_threshold_minutes', 'value' => '15',     'group' => 'staff'],
            ['key' => 'staff_payroll_frequency',      'value' => 'monthly','group' => 'staff'],
            ['key' => 'staff_enable_commission',      'value' => '1',      'group' => 'staff'],
            ['key' => 'staff_default_commission_percent', 'value' => '2',  'group' => 'staff'],
            ['key' => 'staff_enable_performance_bonus','value' => '1',     'group' => 'staff'],

            // ═══════════════════════════════════════════
            // 🎨 UI & DISPLAY SETTINGS
            // ═══════════════════════════════════════════
            ['key' => 'ui_default_theme',             'value' => 'light',  'group' => 'ui'],
            ['key' => 'ui_primary_color',             'value' => '#10b981','group' => 'ui'],
            ['key' => 'ui_items_per_page',            'value' => '20',     'group' => 'ui'],
            ['key' => 'ui_date_format_display',       'value' => 'DD/MM/YYYY', 'group' => 'ui'],
            ['key' => 'ui_enable_animations',         'value' => '1',      'group' => 'ui'],
            ['key' => 'ui_sidebar_collapsed_default', 'value' => '0',      'group' => 'ui'],
            ['key' => 'ui_enable_sound_effects',      'value' => '1',      'group' => 'ui'],
            ['key' => 'ui_receipt_show_logo',         'value' => '1',      'group' => 'ui'],
            ['key' => 'ui_receipt_show_barcode',      'value' => '1',      'group' => 'ui'],
            ['key' => 'ui_receipt_show_qr_code',      'value' => '0',      'group' => 'ui'],

            // ═══════════════════════════════════════════
            // 📅 RESERVATION SETTINGS
            // ═══════════════════════════════════════════
            ['key' => 'reservation_enabled',          'value' => '1',      'group' => 'reservation'],
            ['key' => 'reservation_max_advance_days', 'value' => '30',     'group' => 'reservation'],
            ['key' => 'reservation_default_duration', 'value' => '90',     'group' => 'reservation'],
            ['key' => 'reservation_require_deposit',  'value' => '0',      'group' => 'reservation'],
            ['key' => 'reservation_deposit_percent',  'value' => '20',     'group' => 'reservation'],
            ['key' => 'reservation_cancellation_hours','value' => '24',    'group' => 'reservation'],
            ['key' => 'reservation_send_confirmation','value' => '1',      'group' => 'reservation'],
            ['key' => 'reservation_send_reminder',    'value' => '1',      'group' => 'reservation'],
            ['key' => 'reservation_reminder_hours_before', 'value' => '2', 'group' => 'reservation'],
            ['key' => 'reservation_max_party_size',   'value' => '20',     'group' => 'reservation'],
        ];

        foreach ($settings as $setting) {
            Setting::updateOrCreate(['key' => $setting['key']], $setting);
        }

        $this->command->info('✅ Settings Seeded Successfully! (' . count($settings) . ' settings)');
    }
}