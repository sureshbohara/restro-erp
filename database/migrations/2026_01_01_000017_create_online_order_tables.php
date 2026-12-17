<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // QR Code Orders (self-order)
        Schema::create('qr_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('table_id')->nullable()->constrained('tables')->nullOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->string('session_token')->unique();
            $table->string('customer_phone')->nullable();
            $table->enum('status', ['open', 'ordered', 'closed'])->default('open');
            $table->timestamps();
        });

        // Online Orders (website / third-party)
        Schema::create('online_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->string('source'); // website, app, foodmandu, pathao
            $table->string('external_order_id')->nullable();
            $table->string('customer_name');
            $table->string('customer_phone');
            $table->text('delivery_address')->nullable();
            $table->decimal('total_amount', 15, 2)->default(0);
            $table->enum('status', ['new', 'accepted', 'preparing', 'dispatched', 'completed', 'cancelled'])->default('new');
            $table->timestamps();
        });

        // Scheduled Orders
        Schema::create('scheduled_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->timestamp('scheduled_at');
            $table->enum('status', ['pending', 'processing', 'completed', 'cancelled'])->default('pending');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scheduled_orders');
        Schema::dropIfExists('online_orders');
        Schema::dropIfExists('qr_orders');
    }
};