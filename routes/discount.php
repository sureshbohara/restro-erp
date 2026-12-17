<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Discount\{
    DiscountController,
    CouponController,
    CouponRedemptionController,
    DiscountApprovalController
};

Route::prefix('discount')->name('discount.')->group(function () {

    // Discounts
    Route::resource('discounts', DiscountController::class);
    Route::post('discounts/{discount}/status', [DiscountController::class, 'updateStatus'])->name('discounts.status');

    // Coupons
    Route::resource('coupons', CouponController::class);
    Route::post('coupons/{coupon}/status', [CouponController::class, 'updateStatus'])->name('coupons.status');
    Route::post('coupons/validate', [CouponController::class, 'validate'])->name('coupons.validate');

    // Coupon Redemptions
    Route::resource('coupon-redemptions', CouponRedemptionController::class)->only(['index', 'show']);

    // Discount Approvals
    Route::resource('discount-approvals', DiscountApprovalController::class);
    Route::post('discount-approvals/{discountApproval}/approve', [DiscountApprovalController::class, 'approve'])->name('discount-approvals.approve');
    Route::post('discount-approvals/{discountApproval}/reject', [DiscountApprovalController::class, 'reject'])->name('discount-approvals.reject');
});