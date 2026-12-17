<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Order\OrderController;
use App\Http\Controllers\Order\OrderTransferController;

Route::prefix('order')
    ->name('order.')
    ->group(function () {
        // Orders
        Route::resource('orders', OrderController::class);

        Route::post('orders/{order}/hold',      [OrderController::class, 'hold'])->name('orders.hold');
        Route::post('orders/{order}/resume',    [OrderController::class, 'resume'])->name('orders.resume');
        Route::post('orders/{order}/confirm',   [OrderController::class, 'confirm'])->name('orders.confirm');
        Route::post('orders/{order}/complete', [OrderController::class, 'complete'])->name('orders.complete');
        Route::post('orders/{order}/cancel',    [OrderController::class, 'cancel'])->name('orders.cancel');
        Route::post('orders/{order}/void-item', [OrderController::class, 'voidItem'])->name('orders.void-item');

        // Transfers / Split / Merge
        Route::resource('order-transfers', OrderTransferController::class)
            ->only(['store', 'index']);
    });