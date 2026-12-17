<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Reports\{
    SalesReportController,
    InventoryReportController,
    FinancialReportController,
    StaffReportController,
    KitchenReportController,
    DeliveryReportController
};

Route::prefix('reports')->name('reports.')->group(function () {

    // Sales Reports
    Route::get('sales', [SalesReportController::class, 'index'])->name('sales.index');
    Route::get('sales/daily', [SalesReportController::class, 'daily'])->name('sales.daily');
    Route::get('sales/item-wise', [SalesReportController::class, 'itemWise'])->name('sales.item-wise');
    Route::get('sales/waiter-wise', [SalesReportController::class, 'waiterWise'])->name('sales.waiter-wise');
    Route::get('sales/export', [SalesReportController::class, 'export'])->name('sales.export');

    // Inventory Reports
    Route::get('inventory/stock', [InventoryReportController::class, 'stock'])->name('inventory.stock');
    Route::get('inventory/wastage', [InventoryReportController::class, 'wastage'])->name('inventory.wastage');
    Route::get('inventory/export', [InventoryReportController::class, 'export'])->name('inventory.export');

    // Financial Reports
    Route::get('financial/profit-loss', [FinancialReportController::class, 'profitLoss'])->name('financial.profit-loss');
    Route::get('financial/vat', [FinancialReportController::class, 'vat'])->name('financial.vat');
    Route::get('financial/export', [FinancialReportController::class, 'export'])->name('financial.export');

    // Staff Reports
    Route::get('staff/performance', [StaffReportController::class, 'performance'])->name('staff.performance');
    Route::get('staff/attendance', [StaffReportController::class, 'attendance'])->name('staff.attendance');

    // Kitchen Reports
    Route::get('kitchen/performance', [KitchenReportController::class, 'performance'])->name('kitchen.performance');

    // Delivery Reports
    Route::get('delivery/performance', [DeliveryReportController::class, 'performance'])->name('delivery.performance');
});