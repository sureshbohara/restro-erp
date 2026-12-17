<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Billing\{
    InvoiceController,
    PaymentController,
    RefundController,
    CashDrawerSessionController
};

Route::prefix('billing')->name('billing.')->group(function () {
    
    // Invoices
    Route::resource('invoices', InvoiceController::class);
    Route::post('invoices/from-order/{order}', [InvoiceController::class, 'fromOrder'])->name('invoices.from-order');
    Route::post('invoices/{invoice}/issue', [InvoiceController::class, 'issue'])->name('invoices.issue');
    Route::post('invoices/{invoice}/cancel', [InvoiceController::class, 'cancel'])->name('invoices.cancel');
    Route::post('invoices/{invoice}/reprint', [InvoiceController::class, 'reprint'])->name('invoices.reprint');

    // Payments
    Route::resource('payments', PaymentController::class);
    Route::post('payments/{payment}/refund', [PaymentController::class, 'refund'])->name('payments.refund');

    // Refunds
    Route::resource('refunds', RefundController::class);
    Route::post('refunds/{refund}/approve', [RefundController::class, 'approve'])->name('refunds.approve');
    Route::post('refunds/{refund}/reject', [RefundController::class, 'reject'])->name('refunds.reject');
    Route::post('refunds/{refund}/cancel', [RefundController::class, 'cancel'])->name('refunds.cancel');

    // Cash Drawer Sessions
    Route::resource('cash-drawer-sessions', CashDrawerSessionController::class);
    Route::post('cash-drawer-sessions/{session}/close', [CashDrawerSessionController::class, 'close'])->name('cash-drawer-sessions.close');
});