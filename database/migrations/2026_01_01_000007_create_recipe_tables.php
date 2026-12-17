<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Recipes
        Schema::create('recipes', function (Blueprint $table) {
            $table->id();

            $table->foreignId('branch_id')
                ->constrained('branches')
                ->cascadeOnDelete();

            $table->foreignId('menu_item_id')
                ->nullable()
                ->constrained('menu_items')
                ->nullOnDelete();
            $table->string('name');
            $table->text('instructions')->nullable();
            $table->decimal('yield_quantity', 12, 3)->default(1);
            $table->foreignId('yield_unit_id')
                ->nullable()
                ->constrained('units')
                ->nullOnDelete();
            $table->decimal('total_cost', 15, 2)->default(0);
            $table->decimal('cost_per_portion', 15, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->timestamps();

            $table->unique(['branch_id', 'menu_item_id']);
        });

        // Recipe Ingredients
        Schema::create('recipe_ingredients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')
                ->constrained('recipes')
                ->cascadeOnDelete();
            $table->foreignId('item_id')
                ->constrained('items')
                ->cascadeOnDelete();
            $table->decimal('quantity', 12, 3);
            $table->foreignId('unit_id')
                ->nullable()
                ->constrained('units')
                ->nullOnDelete();
            $table->decimal('unit_cost', 15, 2)->default(0);
            $table->decimal('total_cost', 15, 2)->default(0);
            $table->decimal('wastage_percent', 5, 2)->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // Sub-recipes (recipe linked to recipe)
        Schema::create('sub_recipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_recipe_id')
                ->constrained('recipes')
                ->cascadeOnDelete();
            $table->foreignId('child_recipe_id')
                ->constrained('recipes')
                ->cascadeOnDelete();
            $table->decimal('quantity', 12, 3);
            $table->timestamps();
        });

        // Recipe Variations
        Schema::create('recipe_variations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')
                ->constrained('recipes')
                ->cascadeOnDelete();
            $table->string('name');
            $table->decimal('price_adjustment', 15, 2)->default(0);
            $table->decimal('cost_adjustment', 15, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recipe_variations');
        Schema::dropIfExists('sub_recipes');
        Schema::dropIfExists('recipe_ingredients');
        Schema::dropIfExists('recipes');
    }
};