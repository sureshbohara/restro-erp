<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\{
    LoginController,
    ProfileController,
    UserController,
    RoleController,
    LoginHistoryController
};

Route::middleware('guest')->group(function () {
    Route::get('login', [LoginController::class, 'show'])->name('login');
    Route::post('login', [LoginController::class, 'userLogin']);
});

Route::middleware('auth')->group(function () {
    Route::get('login-history', [LoginHistoryController::class, 'index'])->name('login-history.index');

    Route::post('logout', [LoginController::class, 'userLogout'])->name('logout');

    Route::prefix('profile')->name('profile.')->group(function () {
        Route::get('/', [ProfileController::class, 'editProfile'])->name('edit');
        Route::put('/', [ProfileController::class, 'updateProfile'])->name('update');
        Route::get('/password', [ProfileController::class, 'showChangePassword'])->name('password');
        Route::put('/password', [ProfileController::class, 'changePassword'])->name('password.update');
    });

    Route::resource('users', UserController::class);
    Route::resource('roles', RoleController::class);

    Route::post('users/{user}/status', [UserController::class, 'updateStatus'])->name('users.status');
    Route::post('roles/{role}/status', [RoleController::class, 'updateStatus'])->name('roles.status');
});