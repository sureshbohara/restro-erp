<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Kitchen\{
    PreparationCounterController,
    KitchenOrderController,
    KitchenDisplayController
};

Route::prefix('kitchen')->name('kitchen.')->group(function () {

    Route::resource('preparation-counters', PreparationCounterController::class);
    Route::post('preparation-counters/{preparation_counter}/status', [PreparationCounterController::class, 'updateStatus'])
         ->name('preparation-counters.status');

    Route::resource('kitchen-orders', KitchenOrderController::class);
    Route::post('kitchen-orders/{kitchen_order}/start', [KitchenOrderController::class, 'start'])->name('kitchen-orders.start');
    Route::post('kitchen-orders/{kitchen_order}/ready', [KitchenOrderController::class, 'ready'])->name('kitchen-orders.ready');
    Route::post('kitchen-orders/{kitchen_order}/served', [KitchenOrderController::class, 'served'])->name('kitchen-orders.served'); 
    Route::post('kitchen-orders/{kitchen_order}/cancel', [KitchenOrderController::class, 'cancel'])->name('kitchen-orders.cancel');
    Route::post('kitchen-orders/{kitchen_order}/priority', [KitchenOrderController::class, 'updatePriority'])->name('kitchen-orders.priority');

    Route::get('kds', [KitchenDisplayController::class, 'index'])->name('kds.index');
    Route::get('kds/data', [KitchenDisplayController::class, 'data'])->name('kds.data');
    Route::post('kds/items/{item}/mark-ready', [KitchenDisplayController::class, 'markReady'])->name('kds.items.mark-ready');
    

    Route::post('kds/orders/{kot}/start', [KitchenDisplayController::class, 'startPreparing'])->name('kds.orders.start'); 
    Route::post('kds/orders/{kot}/mark-served', [KitchenDisplayController::class, 'markServed'])->name('kds.orders.mark-served'); 
});