<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Table\{
    TableController,
    ReservationController,
    TableAssignmentController
};

Route::prefix('table')->name('table.')->group(function () {

    Route::resource('tables', TableController::class)
        ->except(['create', 'edit', 'show']);
    
    Route::post('tables/{table}/status', [TableController::class, 'updateStatus'])
        ->name('tables.status');
    
    Route::get('tables/live-status', [TableController::class, 'liveStatus'])
        ->name('tables.live-status');

    // Reservations
    Route::resource('reservations', ReservationController::class)
        ->except(['create', 'edit', 'show']);
    
    Route::post('reservations/{reservation}/confirm', [ReservationController::class, 'confirm'])
        ->name('reservations.confirm');
    
    Route::post('reservations/{reservation}/seat', [ReservationController::class, 'seat'])
        ->name('reservations.seat');
    
    Route::post('reservations/{reservation}/cancel', [ReservationController::class, 'cancel'])
        ->name('reservations.cancel');

    // Table Assignments
    Route::resource('table-assignments', TableAssignmentController::class)
        ->except(['create', 'edit', 'show']);
});