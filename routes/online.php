<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Online\{
    QrOrderController,
    OnlineOrderController,
    ScheduledOrderController
};

// ─── Online Module ───────────────────────────────────────
Route::prefix('online')->name('online.')->group(function () {

    // QR Orders
    Route::resource('qr-orders', QrOrderController::class);
    Route::post('qr-orders/{qrOrder}/close', [QrOrderController::class, 'close'])
        ->name('qr-orders.close');

    // Online Orders
    Route::resource('online-orders', OnlineOrderController::class);
    Route::post('online-orders/{onlineOrder}/accept', [OnlineOrderController::class, 'accept'])
        ->name('online-orders.accept');
    Route::post('online-orders/{onlineOrder}/cancel', [OnlineOrderController::class, 'cancel'])
        ->name('online-orders.cancel');

    // Scheduled Orders
    Route::resource('scheduled-orders', ScheduledOrderController::class);
    Route::post('scheduled-orders/{scheduledOrder}/process', [ScheduledOrderController::class, 'process'])
        ->name('scheduled-orders.process');
});