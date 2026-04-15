<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppNotification extends Model
{
    protected $table = 'notifications';
    
    protected $fillable = ['user_id', 'title', 'message', 'type', 'is_read', 'data'];

    protected $casts = [
        'is_read' => 'boolean',
        'data' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function createForAdmin($type, $title, $message, $data = [])
    {
        return self::create([
            'user_id' => null,
            'title' => $title,
            'message' => $message,
            'type' => $type,
            'is_read' => false,
            'data' => $data,
        ]);
    }

    public static function createForUser($userId, $type, $title, $message, $data = [])
    {
        return self::create([
            'user_id' => $userId,
            'title' => $title,
            'message' => $message,
            'type' => $type,
            'is_read' => false,
            'data' => $data,
        ]);
    }

    public static function notifyNewOrder($order)
    {
        $customerName = $order->user ? $order->user->name : 'Guest';
        return self::createForAdmin('order', 'New Order Received', 
            "Order #{$order->order_number} placed by {$customerName} for $" . number_format($order->total, 2),
            ['order_id' => $order->id, 'order_number' => $order->order_number]
        );
    }

    public static function notifyOrderStatusChange($order, $oldStatus, $newStatus)
    {
        $customerName = $order->user ? $order->user->name : 'Guest';
        $message = "Order #{$order->order_number} status changed from {$oldStatus} to {$newStatus}";
        
        self::createForAdmin('order', 'Order Status Updated', $message, [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'old_status' => $oldStatus,
            'new_status' => $newStatus
        ]);

        if ($order->user) {
            self::createForUser($order->user_id, 'order', 'Order Status Updated', 
                "Your order #{$order->order_number} is now {$newStatus}",
                ['order_id' => $order->id, 'order_number' => $order->order_number]
            );
        }
    }

    public static function notifyPaymentStatusChange($order, $oldStatus, $newStatus)
    {
        $customerName = $order->user ? $order->user->name : 'Guest';
        $message = "Payment for order #{$order->order_number} changed from {$oldStatus} to {$newStatus}";
        
        return self::createForAdmin('payment', 'Payment Status Updated', $message, [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'amount' => $order->total
        ]);
    }

    public static function notifyLowStock($product)
    {
        return self::createForAdmin('stock', 'Low Stock Alert', 
            "Product '{$product->name}' (SKU: {$product->sku}) is running low. Current stock: {$product->stock_quantity}, Minimum alert: {$product->min_stock_alert}",
            ['product_id' => $product->id, 'product_name' => $product->name, 'sku' => $product->sku]
        );
    }

    public static function notifyNewUser($user)
    {
        return self::createForAdmin('user', 'New User Registration', 
            "New user registered: {$user->name} ({$user->email})",
            ['user_id' => $user->id, 'user_name' => $user->name, 'user_email' => $user->email]
        );
    }

    public static function notifyReview($review)
    {
        $productName = $review->product ? $review->product->name : 'Unknown Product';
        return self::createForAdmin('review', 'New Product Review', 
            "New {$review->rating}-star review on '{$productName}': " . substr($review->comment, 0, 100),
            ['review_id' => $review->id, 'product_id' => $review->product_id, 'rating' => $review->rating]
        );
    }
}