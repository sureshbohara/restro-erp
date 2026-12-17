<?php

use Illuminate\Support\Facades\Schedule;

// Auto-close cash drawer sessions at midnight
Schedule::command('cash-drawer:close-stale')->dailyAt('23:59');

// Generate daily sales summary
Schedule::command('reports:daily-sales')->dailyAt('00:05');

// Send scheduled campaigns
Schedule::command('campaigns:send-scheduled')->everyFifteenMinutes();