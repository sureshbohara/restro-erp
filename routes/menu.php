<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Menu\{
    MenuCategoryController,
    MenuItemController,
    MenuItemVariantController,
    ModifierGroupController,
    ModifierController,
    PriceListController,
    ComboMealController
};

Route::prefix('menu')->name('menu.')->group(function () {

    // Menu Categories
    Route::resource('categories', MenuCategoryController::class);
    Route::post('categories/{category}/status', [MenuCategoryController::class, 'updateStatus'])->name('categories.status');

    // Menu Items
    Route::resource('items', MenuItemController::class);
    Route::post('items/{item}/status', [MenuItemController::class, 'updateStatus'])->name('items.status');
    Route::post('items/{item}/stock', [MenuItemController::class, 'updateStock'])->name('items.stock');

    // Item Variants
    Route::resource('item-variants', MenuItemVariantController::class);

    // Modifier Groups
    Route::resource('modifier-groups', ModifierGroupController::class);

    // Modifiers
    Route::resource('modifiers', ModifierController::class);
    Route::post('modifiers/{modifier}/status', [ModifierController::class, 'updateStatus'])->name('modifiers.status');

    // Price Lists
    Route::resource('price-lists', PriceListController::class);
    Route::post('price-lists/{priceList}/status', [PriceListController::class, 'updateStatus'])->name('price-lists.status');

    // Combo Meals
    Route::resource('combo-meals', ComboMealController::class);
    Route::post('combo-meals/{comboMeal}/status', [ComboMealController::class, 'updateStatus'])->name('combo-meals.status');
});