<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Audit\AuditTrailController;

Route::prefix('audit')->name('audit.')->group(function () {
    Route::get('logs', [AuditTrailController::class, 'index'])->name('logs.index');
    Route::get('logs/{log}', [AuditTrailController::class, 'show'])->name('logs.show');
    Route::get('logs/export', [AuditTrailController::class, 'export'])->name('logs.export');
});