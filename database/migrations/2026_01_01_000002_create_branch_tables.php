<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('branches', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code')->unique();
            $table->string('type')->default('branch');
            $table->foreignId('parent_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->text('address')->nullable();
            $table->foreignId('location_id')->nullable()->constrained('locations')->nullOnDelete();
            $table->string('pan_vat_no')->nullable();
            $table->decimal('service_charge_percent', 5, 2)->default(0);
            $table->decimal('vat_percent', 5, 2)->default(13);
            $table->enum('status', ['active', 'inactive'])->default('active');
            
            $table->text('receipt_footer')->nullable();
            $table->string('printer_ip', 50)->nullable();
            
            $table->timestamps();

        });
    }

    public function down(): void
    {
        Schema::dropIfExists('branches');
    }
};