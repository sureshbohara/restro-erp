<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CRM\{
    CustomerController,
    MembershipTierController,
    LoyaltyPointController,
    WalletTransactionController,
    CustomerFeedbackController
};

Route::prefix('crm')->name('crm.')->group(function () {
    // Customers
    Route::resource('customers', CustomerController::class);
    Route::post('customers/{customer}/status', [CustomerController::class, 'updateStatus'])->name('customers.status');

    

    // Membership Tiers
    Route::resource('membership-tiers', MembershipTierController::class);
    Route::post('membership-tiers/{membershipTier}/status', [MembershipTierController::class, 'updateStatus'])->name('membership-tiers.status');

    // Loyalty Points
    Route::resource('loyalty-points', LoyaltyPointController::class)->only(['index', 'store']);
    Route::post('loyalty-points/{customer}/redeem', [LoyaltyPointController::class, 'redeem'])->name('loyalty-points.redeem');

    // Wallet Transactions
    Route::resource('wallet-transactions', WalletTransactionController::class)->only(['index', 'store','show']);

    // Customer Feedbacks
    Route::resource('customer-feedbacks', CustomerFeedbackController::class);
    Route::post('customer-feedbacks/{customerFeedback}/status', [CustomerFeedbackController::class, 'updateStatus'])
    ->name('customer-feedbacks.status');
    Route::post('customer-feedbacks/{feedback}/resolve', [CustomerFeedbackController::class, 'resolve'])->name('customer-feedbacks.resolve');
});