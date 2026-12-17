<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Staff
        Schema::create('staff', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('employee_code');
            $table->string('name');
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('gender')->nullable();
            $table->text('address')->nullable();
            $table->string('designation'); // manager, cashier, waiter, chef, rider
            $table->date('joining_date');
            $table->date('resign_date')->nullable();
            $table->decimal('basic_salary', 15, 2)->default(0);
            $table->decimal('commission_percent', 5, 2)->default(0);
            $table->enum('status', ['active', 'inactive', 'resigned'])->default('active')->index();
            $table->timestamps();
            $table->softDeletes();
            $table->unique(['branch_id', 'employee_code']);
        });

      
        Schema::create('shifts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->string('name');
            $table->time('start_time');
            $table->time('end_time');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

       
        Schema::create('staff_shifts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->foreignId('shift_id')->constrained('shifts')->cascadeOnDelete();
            $table->date('shift_date')->index();
            $table->enum('status', ['scheduled', 'present', 'absent', 'leave'])->default('scheduled');
            $table->timestamps();
        });

      
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->date('attendance_date')->index();
            $table->timestamp('check_in')->nullable();
            $table->timestamp('check_out')->nullable();
            $table->decimal('total_hours', 5, 2)->default(0);
            $table->enum('status', ['present', 'absent', 'late', 'half_day', 'leave'])->default('present')->index();
            $table->enum('check_in_method', ['manual', 'system_login', 'biometric', 'qr_code'])->default('manual');
            $table->string('device_id')->nullable(); 
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->unique(['staff_id', 'attendance_date']);
        });

   
        Schema::create('payrolls', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->string('month')->index(); 
            $table->decimal('basic_salary', 15, 2)->default(0);
            $table->decimal('allowances', 15, 2)->default(0);
            $table->decimal('commission', 15, 2)->default(0);
            $table->decimal('tips', 15, 2)->default(0);
            $table->decimal('overtime_amount', 15, 2)->default(0);
            $table->decimal('deductions', 15, 2)->default(0);
            $table->decimal('net_salary', 15, 2)->default(0);
            $table->enum('status', ['draft', 'approved', 'paid'])->default('draft')->index();
            $table->date('paid_date')->nullable();
            $table->integer('working_days')->default(0);
            $table->integer('absent_days')->default(0); 
            $table->timestamps();
            $table->unique(['staff_id', 'month']); 
        });

       
        Schema::create('tips', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('staff_id')->nullable()->constrained('staff')->nullOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete(); 
            $table->decimal('amount', 15, 2);
            $table->string('payment_method')->nullable();
            $table->date('tip_date')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tips');
        Schema::dropIfExists('payrolls');
        Schema::dropIfExists('attendances');
        Schema::dropIfExists('staff_shifts');
        Schema::dropIfExists('shifts');
        Schema::dropIfExists('staff');
    }
};