<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Accounting\{
    AccountGroupController,
    AccountController,
    JournalEntryController,
    ExpenseController,
    ExpenseCategoryController,
    FinancialPeriodController
};

Route::prefix('accounting')->name('accounting.')->group(function () {

    // Account Groups
    Route::resource('account-groups', AccountGroupController::class);

    // Accounts
    Route::resource('accounts', AccountController::class);
    Route::post('accounts/{account}/status', [AccountController::class, 'updateStatus'])->name('accounts.status');

    // Journal Entries
    Route::resource('journal-entries', JournalEntryController::class);
    Route::post('journal-entries/{journalEntry}/post', [JournalEntryController::class, 'post'])->name('journal-entries.post');
    Route::post('journal-entries/{journalEntry}/void', [JournalEntryController::class, 'void'])->name('journal-entries.void');

    // Expense Categories
    Route::resource('expense-categories', ExpenseCategoryController::class);

    // Expenses
    Route::resource('expenses', ExpenseController::class);
    Route::post('expenses/{expense}/approve', [ExpenseController::class, 'approve'])->name('expenses.approve');
    Route::post('expenses/{expense}/mark-paid', [ExpenseController::class, 'markPaid'])->name('expenses.mark-paid');

    // Financial Periods
    Route::resource('financial-periods', FinancialPeriodController::class);
    Route::post('financial-periods/{financialPeriod}/close', [FinancialPeriodController::class, 'close'])->name('financial-periods.close');
});