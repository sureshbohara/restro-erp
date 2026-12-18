<?php

return [

    'procurement' => [
        'inventory_asset' => '1400',      // Inventory - Raw Materials (Asset)
        'payable'         => '2100',      // Accounts Payable (Liability)
        'general_expense' => '5700',      // Office Supplies / General Expense
    ],

 
    'inventory' => [
        'inventory_asset'     => '1400',  // Inventory - Raw Materials
        'cogs'                => '5100',  // Cost of Goods Sold (COGS)
        'inventory_shrinkage' => '5800',  // Wastage Expense
        'inventory_overage'   => '4100',  // Sales Revenue (वा छुट्टै gain account भए त्यो code)
    ],

 
    'billing' => [
        'sales_revenue'       => '4100',  // Sales Revenue
        'service_charge'      => '4200',  // Service Charge Income
        'vat_payable'         => '2200',  // VAT Payable
        'discount_given'      => '4300',  // Discount Given
        'cash'                => '1100',  // Cash in Hand
        'bank'                => '1200',  // Nabil Bank Account
        'receivable'          => '1300',  // Accounts Receivable
    ],

 
    'hr' => [
        'salaries_expense'    => '5400',  // Staff Salaries
        'wages_payable'       => '2100',  // Accounts Payable (वा छुट्टै wages payable भए त्यो code)
        'cash'                => '1100',  // Cash in Hand (Salary paid in cash)
        'bank'                => '1200',  // Nabil Bank Account (Salary paid via bank)
    ],

 
    'transport' => [
        'fuel_expense'        => '5500',  // Maintenance Expense (Vehicle fuel)
        'delivery_expense'    => '5600',  // Marketing/Delivery Expense
        'transport_revenue'   => '4100',  // Sales Revenue (Delivery charge income)
        'payable'             => '2100',  // Accounts Payable (Rider/Transport due)
    ],

 
    'common' => [
        'cash'        => '1100',
        'bank'        => '1200',
        'receivable'  => '1300',
        'payable'     => '2100',
        'vat_payable' => '2200',
    ],

];