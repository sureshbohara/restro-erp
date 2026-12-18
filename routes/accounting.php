<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Accounting\{
    AccountGroupController,
    AccountController,
    BankAccountController,       
    JournalEntryController,
    ExpenseController,
    FinancialPeriodController,
    OpeningBalanceController        
};

Route::prefix('accounting')->name('accounting.')->group(function () {

    // ==========================================
    // 1. Chart of Accounts
    // ==========================================
    Route::resource('account-groups', AccountGroupController::class);
    
    Route::resource('accounts', AccountController::class);
    Route::post('accounts/{account}/status', [AccountController::class, 'updateStatus'])->name('accounts.status');

    // Bank Accounts 
    Route::resource('bank-accounts', BankAccountController::class);
    Route::post('bank-accounts/{bankAccount}/status', [BankAccountController::class, 'updateStatus'])->name('bank-accounts.status');

    // ==========================================
    // 2. Journal & Transactions
    // ==========================================
    Route::resource('journal-entries', JournalEntryController::class);
    Route::post('journal-entries/{journalEntry}/post', [JournalEntryController::class, 'post'])->name('journal-entries.post');
    Route::post('journal-entries/{journalEntry}/void', [JournalEntryController::class, 'void'])->name('journal-entries.void');


    
    Route::resource('expenses', ExpenseController::class);
    Route::post('expenses/{expense}/approve', [ExpenseController::class, 'approve'])->name('expenses.approve');
    Route::post('expenses/{expense}/reject', [ExpenseController::class, 'reject'])->name('expenses.reject'); 
    Route::post('expenses/{expense}/mark-paid', [ExpenseController::class, 'markPaid'])->name('expenses.mark-paid');

    // ==========================================
    // 4. Financial Periods & Setup
    // ==========================================
    Route::resource('financial-periods', FinancialPeriodController::class);
    Route::post('financial-periods/{financialPeriod}/close', [FinancialPeriodController::class, 'close'])->name('financial-periods.close');
    Route::post('financial-periods/{financialPeriod}/reopen', [FinancialPeriodController::class, 'reopen'])->name('financial-periods.reopen'); 

    // Opening Balances 
    Route::get('opening-balances', [OpeningBalanceController::class, 'index'])->name('opening-balances.index');
    Route::post('opening-balances', [OpeningBalanceController::class, 'store'])->name('opening-balances.store');
    Route::put('opening-balances/{openingBalance}', [OpeningBalanceController::class, 'update'])->name('opening-balances.update');
    Route::delete('opening-balances/{openingBalance}', [OpeningBalanceController::class, 'destroy'])->name('opening-balances.destroy');


    

});