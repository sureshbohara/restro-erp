<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_no')->unique();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->foreignId('table_id')->nullable()->constrained('tables')->nullOnDelete();
            $table->foreignId('waiter_id')->nullable()->constrained('staff')->nullOnDelete();

            $table->enum('order_type', ['dine_in', 'takeaway', 'delivery', 'online', 'scheduled'])->default('dine_in');
            $table->enum('status', [
                'draft', 'hold', 'confirmed', 'in_kitchen',
                'ready', 'served', 'billed', 'paid', 'cancelled',
            ])->default('draft');

            $table->enum('payment_status', ['unpaid', 'partial', 'paid'])->default('unpaid');

            $table->integer('guest_count')->default(1);
            $table->text('order_notes')->nullable();

            $table->decimal('sub_total', 15, 2)->default(0);
            $table->decimal('discount_amount', 15, 2)->default(0);
            $table->decimal('service_charge', 15, 2)->default(0);
            $table->decimal('vat_amount', 15, 2)->default(0);
            $table->decimal('total_amount', 15, 2)->default(0);
            $table->decimal('paid_amount', 15, 2)->default(0);
            $table->decimal('balance', 15, 2)->default(0);

      
            $table->string('payment_method', 50)->nullable();
            $table->string('payment_reference', 255)->nullable();

            $table->string('cancellation_reason')->nullable();
            $table->foreignId('cancelled_by')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('served_at')->nullable();
            $table->timestamp('billed_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['branch_id', 'status']);
            $table->index('order_no');
            $table->index('created_at');
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('menu_item_id')->constrained('menu_items')->cascadeOnDelete();
            $table->foreignId('variant_id')->nullable()->constrained('menu_item_variants')->nullOnDelete();

            $table->decimal('quantity', 12, 3);
            $table->decimal('unit_price', 15, 2);
            $table->decimal('total_price', 15, 2);
            $table->decimal('discount', 15, 2)->default(0);

            $table->enum('status', ['pending', 'preparing', 'ready', 'served', 'voided'])->default('pending');
            $table->decimal('tax_amount', 15, 2)->default(0);

            $table->text('notes')->nullable();
            $table->boolean('is_voided')->default(false);
            $table->string('void_reason')->nullable();
            $table->foreignId('voided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('order_item_modifiers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_item_id')->constrained('order_items')->cascadeOnDelete();
            $table->foreignId('modifier_id')->constrained('modifiers')->cascadeOnDelete();
            $table->decimal('price', 15, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('order_transfers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('from_order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('to_order_id')->constrained('orders')->cascadeOnDelete();
            $table->enum('type', ['transfer', 'split', 'merge'])->default('transfer');
            $table->text('remarks')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_transfers');
        Schema::dropIfExists('order_item_modifiers');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
    }
};