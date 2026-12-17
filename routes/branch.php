<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Branch\{
    BranchController
};

Route::prefix('branch')->name('branch.')->group(function () {
    // Branches
    Route::resource('branches', BranchController::class);
    Route::post('branches/{branch}/status', [BranchController::class, 'updateStatus'])->name('branches.status');
    Route::post('branches/{branch}/switch', [BranchController::class, 'switchBranch'])->name('branches.switch');

});