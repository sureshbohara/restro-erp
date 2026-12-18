<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Database\Eloquent\Relations\Relation; 

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {

        Relation::morphMap([
            'customer' => \App\Models\CRM\Customer::class,
            'supplier' => \App\Models\Purchase\Supplier::class,
        ]);
    }
}