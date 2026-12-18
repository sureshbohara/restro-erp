<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Reports\{
    AccountingReportController,
    SalesReportController,
    InventoryReportController,
    FinancialReportController,
    StaffReportController,
    KitchenReportController,
    DeliveryReportController
};

// ==========================================
// ACCOUNTING REPORTS 
// ==========================================
Route::prefix('accounting/reports')->name('accounting.reports.')->group(function () {
    Route::get('/', [AccountingReportController::class, 'index'])->name('index');
    Route::get('trial-balance', [AccountingReportController::class, 'trialBalance'])->name('trial-balance');
    Route::get('profit-loss', [AccountingReportController::class, 'profitLoss'])->name('profit-loss');
    Route::get('balance-sheet', [AccountingReportController::class, 'balanceSheet'])->name('balance-sheet');
    Route::get('general-ledger', [AccountingReportController::class, 'generalLedger'])->name('general-ledger');
    Route::get('account-statement', [AccountingReportController::class, 'accountStatement'])->name('account-statement');
});

// ==========================================
// OTHER REPORTS 
// ==========================================
Route::prefix('reports')->name('reports.')->group(function () {

    // ================= SALES =================
    Route::prefix('sales')->name('sales.')->group(function () {
        Route::get('/', [SalesReportController::class, 'index'])->name('index');
        Route::get('daily', [SalesReportController::class, 'daily'])->name('daily');
        Route::get('item-wise', [SalesReportController::class, 'itemWise'])->name('item-wise');
        Route::get('waiter-wise', [SalesReportController::class, 'waiterWise'])->name('waiter-wise');
        Route::get('discount', [SalesReportController::class, 'discount'])->name('discount');
        Route::get('customer', [SalesReportController::class, 'customer'])->name('customer');
        Route::get('hourly', [SalesReportController::class, 'hourly'])->name('hourly');
        Route::get('export', [SalesReportController::class, 'export'])->name('export');
        Route::get('discount-export', [SalesReportController::class, 'discountExport'])->name('discount-export');
        Route::get('customer-export', [SalesReportController::class, 'customerExport'])->name('customer-export');
    });

    // ================= INVENTORY =================
    Route::prefix('inventory')->name('inventory.')->group(function () {
        Route::get('stock', [InventoryReportController::class, 'stock'])->name('stock');
        Route::get('wastage', [InventoryReportController::class, 'wastage'])->name('wastage');
        Route::get('stock-movement', [InventoryReportController::class, 'stockMovement'])->name('stock-movement');
        Route::get('export', [InventoryReportController::class, 'export'])->name('export');
        Route::get('wastage-export', [InventoryReportController::class, 'wastageExport'])->name('wastage-export');
    });

    // ================= FINANCIAL =================
    Route::prefix('financial')->name('financial.')->group(function () {
        Route::get('profit-loss', [FinancialReportController::class, 'profitLoss'])->name('profit-loss');
        Route::get('vat', [FinancialReportController::class, 'vat'])->name('vat');
        Route::get('payment-methods', [FinancialReportController::class, 'paymentMethods'])->name('payment-methods');
        Route::get('export', [FinancialReportController::class, 'export'])->name('export');
        Route::get('payment-methods-export', [FinancialReportController::class, 'paymentMethodsExport'])->name('payment-methods-export');
    });

    // ================= STAFF =================
    Route::prefix('staff')->name('staff.')->group(function () {
        Route::get('performance', [StaffReportController::class, 'performance'])->name('performance');
        Route::get('attendance', [StaffReportController::class, 'attendance'])->name('attendance');
        Route::get('performance-export', [StaffReportController::class, 'performanceExport'])->name('performance-export');
        Route::get('attendance-export', [StaffReportController::class, 'attendanceExport'])->name('attendance-export');
    });

    // ================= KITCHEN =================
    Route::prefix('kitchen')->name('kitchen.')->group(function () {
        Route::get('performance', [KitchenReportController::class, 'performance'])->name('performance');
        Route::get('performance-export', [KitchenReportController::class, 'performanceExport'])->name('performance-export');
    });

    // ================= DELIVERY =================
    Route::prefix('delivery')->name('delivery.')->group(function () {
        Route::get('performance', [DeliveryReportController::class, 'performance'])->name('performance');
        Route::get('performance-export', [DeliveryReportController::class, 'performanceExport'])->name('performance-export');
    });

});