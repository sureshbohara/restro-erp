<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Delivery Zones
        Schema::create('delivery_zones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->string('name');
            $table->decimal('delivery_charge', 15, 2)->default(0);
            $table->decimal('min_order_amount', 15, 2)->default(0);
            $table->integer('estimated_minutes')->default(30);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Riders
        Schema::create('riders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('staff_id')->nullable()->constrained('staff')->nullOnDelete();
            $table->string('name');
            $table->string('phone');
            $table->string('vehicle_no')->nullable();
            $table->enum('status', ['available', 'busy', 'offline'])->default('available');
            $table->timestamps();
        });

        // Delivery Orders
        Schema::create('deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('delivery_zone_id')->nullable()->constrained('delivery_zones')->nullOnDelete();
            $table->foreignId('rider_id')->nullable()->constrained('riders')->nullOnDelete();
            $table->string('receiver_name')->nullable();
            $table->string('receiver_phone')->nullable();
            $table->text('delivery_address');
            $table->decimal('delivery_charge', 15, 2)->default(0);
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->timestamp('dispatched_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->enum('status', ['pending', 'assigned', 'picked', 'on_way', 'delivered', 'cancelled'])->default('pending');
            $table->integer('estimated_minutes')->default(30);
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deliveries');
        Schema::dropIfExists('riders');
        Schema::dropIfExists('delivery_zones');
    }
};