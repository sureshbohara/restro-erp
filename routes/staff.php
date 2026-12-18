<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Staff\{
    StaffController,
    ShiftController,
    StaffShiftController,
    AttendanceController,
    PayrollController,
    TipController
};

Route::prefix('staff')->name('staff.')->middleware(['auth'])->group(function () {

    // Staff
    Route::resource('staff', StaffController::class);
    Route::post('staff/{staff}/status', [StaffController::class, 'updateStatus'])->name('staff.status');

    // Shifts
    Route::resource('shifts', ShiftController::class);
    Route::post('shifts/{shift}/status', [ShiftController::class, 'updateStatus'])->name('shifts.status');

    // Staff Shifts (Scheduling)
    Route::resource('staff-shifts', StaffShiftController::class);

    // Attendance 
    Route::resource('attendances', AttendanceController::class);
    Route::post('attendances/check-in', [AttendanceController::class, 'selfCheckIn'])->name('attendances.check-in');
    Route::post('attendances/check-out', [AttendanceController::class, 'selfCheckOut'])->name('attendances.check-out');
    Route::post('attendances/bulk-mark-present', [AttendanceController::class, 'bulkMarkPresent'])->name('attendances.bulk-mark-present');

    // Payrolls 
    Route::resource('payrolls', PayrollController::class);
    Route::post('payrolls/generate', [PayrollController::class, 'generate'])->name('payrolls.generate');
    Route::post('payrolls/{payroll}/approve', [PayrollController::class, 'approve'])->name('payrolls.approve');
    Route::post('payrolls/{payroll}/mark-paid', [PayrollController::class, 'markPaid'])->name('payrolls.mark-paid');

    // Tips
    Route::resource('tips', TipController::class);
});