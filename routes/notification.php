<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Notification\{
    MessageLogController,
    CampaignController,
    NotificationController
};

Route::prefix('notifications')->name('notifications.')->group(function () {

    Route::get('/recent', [NotificationController::class, 'recent'])->name('recent');


    Route::get('/', [NotificationController::class, 'index'])->name('index');
    Route::post('{notification}/read', [NotificationController::class, 'markAsRead'])->name('read');
    Route::post('read-all', [NotificationController::class, 'markAllAsRead'])->name('read-all');

 
    Route::resource('message-logs', MessageLogController::class)->only(['index', 'show']);

  
    Route::resource('campaigns', CampaignController::class);
    Route::post('campaigns/{campaign}/send', [CampaignController::class, 'send'])->name('campaigns.send');
    Route::post('campaigns/{campaign}/cancel', [CampaignController::class, 'cancel'])->name('campaigns.cancel');
});