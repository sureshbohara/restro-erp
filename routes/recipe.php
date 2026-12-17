<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Recipe\RecipeController;

Route::prefix('recipe')->name('recipe.')->group(function () {
    Route::resource('recipes', RecipeController::class);
    Route::post('recipes/{recipe}/status', [RecipeController::class, 'updateStatus'])->name('recipes.status');
    Route::post('recipes/{recipe}/calculate-cost', [RecipeController::class, 'calculateCost'])->name('recipes.calculate-cost');
});