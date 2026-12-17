<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\System\DeviceController;

Route::prefix('system')->name('system.')->group(function () {
    // Devices
    Route::resource('devices', DeviceController::class);
    Route::post('devices/{device}/status', [DeviceController::class, 'updateStatus'])->name('devices.status');
});