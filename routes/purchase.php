<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Purchase\{
    SupplierController,
    PurchaseOrderController,
    GoodsReceiveNoteController
};

Route::prefix('purchase')->name('purchase.')->group(function () {

    // Suppliers
    Route::resource('suppliers', SupplierController::class);
    Route::post('suppliers/{supplier}/status', [SupplierController::class, 'updateStatus'])->name('suppliers.status');

    // Purchase Orders
    Route::resource('purchase-orders', PurchaseOrderController::class);
    Route::post('purchase-orders/{purchaseOrder}/approve', [PurchaseOrderController::class, 'approve'])->name('purchase-orders.approve');
    Route::post('purchase-orders/{purchaseOrder}/cancel', [PurchaseOrderController::class, 'cancel'])->name('purchase-orders.cancel');

    // GRN
    Route::resource('grns', GoodsReceiveNoteController::class);
    Route::post('grns/{grn}/approve', [GoodsReceiveNoteController::class, 'approve'])->name('grns.approve');
    Route::post('grns/{grn}/post', [GoodsReceiveNoteController::class, 'post'])->name('grns.post');
});