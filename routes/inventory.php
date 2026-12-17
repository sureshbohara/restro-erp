<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Inventory\{
    StoreController,
    ItemController,
    InventoryBatchController,
    InventoryTransactionController,
    StockTransferController,
    StockAdjustmentController,
    WastageController
};

Route::prefix('inventory')->name('inventory.')->group(function () {
    
    // Stores
    Route::resource('stores', StoreController::class);
    Route::post('stores/{store}/status', [StoreController::class, 'updateStatus'])->name('stores.status');

    // Items
    Route::resource('items', ItemController::class);
    Route::post('items/{item}/status', [ItemController::class, 'updateStatus'])->name('items.status');

    // Batches
    Route::resource('batches', InventoryBatchController::class)->only(['index', 'show', 'store']);

    // Transactions & Stock Overview
    Route::get('transactions/stock', [InventoryTransactionController::class, 'stock'])->name('transactions.stock');
    Route::resource('transactions', InventoryTransactionController::class)->only(['index', 'show']);

    // Stock Transfers
    Route::resource('stock-transfers', StockTransferController::class);
    Route::post('stock-transfers/{stockTransfer}/send', [StockTransferController::class, 'send'])->name('stock-transfers.send');
    Route::post('stock-transfers/{stockTransfer}/receive', [StockTransferController::class, 'receive'])->name('stock-transfers.receive');

    // Stock Adjustments
    Route::resource('stock-adjustments', StockAdjustmentController::class);
    Route::post('stock-adjustments/{stockAdjustment}/approve', [StockAdjustmentController::class, 'approve'])->name('stock-adjustments.approve');

    // Wastages
    Route::resource('wastages', WastageController::class);
});