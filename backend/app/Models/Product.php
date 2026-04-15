<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\AppNotification;

class Product extends Model
{
     protected $fillable = [
         'name',
         'slug',
         'description',
         'price',
         'cost_price',
         'sale_price',
         'discount_percentage',
         'stock_quantity',
         'min_stock_alert',
         'sku',
         'size',
         'color',
         'images',
         'category_id',
         'is_active',
         'is_featured',
         'is_on_sale',
         'is_best_seller',
         'is_new_arrival',
         'is_special_offer',
     ];

    protected $casts = [
        'images' => 'array',
        'price' => 'decimal:2',
        'cost_price' => 'decimal:2',
        'sale_price' => 'decimal:2',
        'discount_percentage' => 'integer',
        'is_active' => 'boolean',
        'is_featured' => 'boolean',
        'is_on_sale' => 'boolean',
        'is_best_seller' => 'boolean',
        'is_new_arrival' => 'boolean',
        'is_special_offer' => 'boolean',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function carts(): HasMany
    {
        return $this->hasMany(Cart::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    protected static function boot()
    {
        parent::boot();

        static::updated(function ($product) {
            if ($product->wasChanged('stock_quantity') && $product->stock_quantity <= $product->min_stock_alert && $product->stock_quantity > 0) {
                AppNotification::notifyLowStock($product);
            }
        });
    }

    public function isLowStock(): bool
     {
         return $this->stock_quantity <= $this->min_stock_alert;
     }

     public function getImagesAttribute($value)
     {
         return $value ? json_decode($value, true) : [];
     }
}
