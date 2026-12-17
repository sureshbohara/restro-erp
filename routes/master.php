<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Master\{
    TaxRateController,
    PaymentMethodController,
    CurrencyController,
    UnitController,
    NumberSequenceController,
    SettingController,
    LocationController
};

Route::prefix('master')->name('master.')->group(function () {

    // Tax Rates
    Route::resource('tax-rates', TaxRateController::class);
    Route::post('tax-rates/{taxRate}/status', [TaxRateController::class, 'updateStatus'])->name('tax-rates.status');

    // Payment Methods
    Route::resource('payment-methods', PaymentMethodController::class);
    Route::post('payment-methods/{paymentMethod}/status', [PaymentMethodController::class, 'updateStatus'])->name('payment-methods.status');

    // Currencies
    Route::resource('currencies', CurrencyController::class);
    Route::post('currencies/{currency}/base', [CurrencyController::class, 'setBase'])->name('currencies.base');

    // Units
    Route::resource('units', UnitController::class);
    Route::post('units/{unit}/status', [UnitController::class, 'updateStatus'])->name('units.status');

    // Number Sequences
    Route::resource('number-sequences', NumberSequenceController::class);
    Route::post(
    'number-sequences/{numberSequence}/status',
    [NumberSequenceController::class, 'updateStatus']
)->name('number-sequences.status');

    // Settings
    Route::get('settings', [SettingController::class, 'index'])->name('settings.index');
    Route::post('settings', [SettingController::class, 'update'])->name('settings.update');

    // Locations
    Route::resource('locations', LocationController::class);
    Route::post('locations/{location}/status', [LocationController::class, 'updateStatus'])->name('locations.status');
});