<?php

use Illuminate\Support\Facades\Route;

Route::middleware('web')->group(function () {

    // Auth routes (Login, Profile, Users, Roles, Login History)
    require __DIR__ . '/auth.php';



     Route::get('/global-search', [App\Http\Controllers\GlobalSearchController::class, 'search'])
    ->name('global-search');

    // Authenticated routes
    Route::middleware(['auth'])->group(function () {

        // Dashboard
        require __DIR__ . '/dashboard.php';

        // Master Data
        require __DIR__ . '/master.php';

        // Branch
        require __DIR__ . '/branch.php';

        // Staff
        require __DIR__ . '/staff.php';

        // CRM
        require __DIR__ . '/crm.php';

        // Table
        require __DIR__ . '/table.php';

        // Menu
        require __DIR__ . '/menu.php';

        // Recipe
        require __DIR__ . '/recipe.php';

        // Inventory
        require __DIR__ . '/inventory.php';

        // Purchase
        require __DIR__ . '/purchase.php';

        // Order
        require __DIR__ . '/order.php';

        // Kitchen
        require __DIR__ . '/kitchen.php';

        // Delivery
        require __DIR__ . '/delivery.php';

        // Billing
        require __DIR__ . '/billing.php';

        // Discount
        require __DIR__ . '/discount.php';

        // Accounting
        require __DIR__ . '/accounting.php';

        // Notification
        require __DIR__ . '/notification.php';

        // Online
        require __DIR__ . '/online.php';

        // Reports
        require __DIR__ . '/reports.php';

        // ⭐ Audit Trail (System & Security)
        require __DIR__ . '/audit.php';
        require __DIR__ . '/system.php';
    });
});