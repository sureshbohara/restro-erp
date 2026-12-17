<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {

        Schema::create('membership_tiers', function (Blueprint $table) {
            $table->id();
            $table->string('name'); 
            $table->decimal('min_spend', 15, 2)->default(0);
            $table->decimal('discount_percent', 5, 2)->default(0);
            $table->decimal('points_multiplier', 5, 2)->default(1.00);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Customers
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete(); // Multi-branch support
            $table->string('code')->unique()->nullable();
            $table->string('name');
            $table->string('phone')->unique();
            $table->string('email')->nullable();
            $table->date('dob')->nullable();
            $table->date('anniversary')->nullable();
            $table->text('address')->nullable();
            $table->text('notes')->nullable();
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->foreignId('membership_tier_id')->nullable()->constrained('membership_tiers')->nullOnDelete();
            $table->integer('loyalty_points')->default(0);
            $table->decimal('wallet_balance', 15, 2)->default(0);
            $table->decimal('total_spent', 15, 2)->default(0);
            $table->integer('total_orders')->default(0);
            $table->string('segment')->nullable(); // new, regular, vip, inactive
            $table->text('preferences')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Loyalty Points Ledger
        Schema::create('loyalty_points', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->foreignId('order_id')->nullable(); 
            $table->enum('type', ['earned', 'redeemed', 'expired', 'adjusted']);
            $table->integer('points');
            $table->decimal('point_value', 15, 2)->default(0);
            $table->date('expiry_date')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        // Customer Wallet Transactions
        Schema::create('wallet_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->enum('type', ['credit', 'debit']);
            $table->decimal('amount', 15, 2);
            $table->decimal('balance_after', 15, 2);
            $table->string('reference_type')->nullable();
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        // Customer Feedback
        Schema::create('customer_feedback', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->foreignId('order_id')->nullable();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->integer('rating'); // 1-5
            $table->text('comments')->nullable();
            $table->enum('type', ['complaint', 'compliment', 'suggestion'])->default('suggestion');
            $table->enum('status', ['open', 'in_progress', 'resolved'])->default('open');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customer_feedback');
        Schema::dropIfExists('wallet_transactions');
        Schema::dropIfExists('loyalty_points');
        Schema::dropIfExists('customers');
        Schema::dropIfExists('membership_tiers');
    }
};