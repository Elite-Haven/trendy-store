<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->decimal('sale_price', 10, 2)->nullable()->after('cost_price');
            $table->integer('discount_percentage')->default(0)->after('sale_price');
            $table->boolean('is_featured')->default(false)->after('is_active');
            $table->boolean('is_on_sale')->default(false)->after('is_featured');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['sale_price', 'discount_percentage', 'is_featured', 'is_on_sale']);
        });
    }
};
