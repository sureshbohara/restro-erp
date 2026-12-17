<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Delivery\{
    DeliveryZoneController,
    RiderController,
    DeliveryController
};

Route::prefix('delivery')->name('delivery.')->group(function () {

    // Delivery Zones
    Route::resource('zones', DeliveryZoneController::class);
    Route::post('zones/{zone}/status', [DeliveryZoneController::class, 'updateStatus'])
        ->name('zones.status');


    Route::get('riders', [RiderController::class, 'index'])->name('riders.index');
    Route::post('riders/{rider}/status', [RiderController::class, 'updateStatus'])
        ->name('riders.status');

    // Deliveries
    Route::resource('deliveries', DeliveryController::class);
    Route::post('deliveries/{delivery}/assign', [DeliveryController::class, 'assignRider'])
        ->name('deliveries.assign');
    Route::post('deliveries/{delivery}/dispatch', [DeliveryController::class, 'dispatch'])
        ->name('deliveries.dispatch');
    Route::post('deliveries/{delivery}/delivered', [DeliveryController::class, 'markDelivered'])
        ->name('deliveries.delivered');
    Route::post('deliveries/{delivery}/cancel', [DeliveryController::class, 'cancel'])
        ->name('deliveries.cancel');
});