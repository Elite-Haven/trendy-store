<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\OrderPlaced;
use App\Models\AppNotification;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class OrderController extends Controller
{
    public function index()
    {
        $orders = Order::with('items.product')
            ->where('user_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($orders);
    }

    public function show($id)
    {
        $order = Order::with(['items.product', 'user'])
            ->where('user_id', Auth::id())
            ->findOrFail($id);

        return response()->json($order);
    }

    public function track($orderNumber)
    {
        $order = Order::with('items.product')
            ->where('order_number', $orderNumber)
            ->first();

        if (!$order) {
            return response()->json(['error' => 'Order not found'], 404);
        }

        return response()->json($order);
    }

    public function store(Request $request)
    {
        $request->validate([
            'shipping_address' => 'required|string',
            'payment_method' => 'required|string',
        ]);

        $sessionId = $request->session_id ?? null;

        $cartItems = Cart::with('product')
            ->where(function ($query) use ($sessionId) {
                if (Auth::check()) {
                    $query->where('user_id', Auth::id());
                } else {
                    $query->where('session_id', $sessionId);
                }
            })
            ->get();

        if ($cartItems->isEmpty()) {
            return response()->json(['error' => 'Cart is empty'], 400);
        }

        foreach ($cartItems as $item) {
            if ($item->product->stock_quantity < $item->quantity) {
                return response()->json([
                    'error' => 'Insufficient stock for ' . $item->product->name
                ], 400);
            }
        }

        $subtotal = 0;
        $orderItems = [];

        foreach ($cartItems as $item) {
            $lineTotal = $item->product->price * $item->quantity;
            $subtotal += $lineTotal;

            $orderItems[] = [
                'product_id' => $item->product_id,
                'quantity' => $item->quantity,
                'unit_price' => $item->product->price,
                'subtotal' => $lineTotal,
            ];
        }

        $tax = $subtotal * 0.1;
        $shippingCost = $subtotal > 500 ? 0 : 50;
        $total = $subtotal + $tax + $shippingCost;

        $order = DB::transaction(function () use ($orderItems, $subtotal, $tax, $shippingCost, $total, $request, $sessionId) {
            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'user_id' => Auth::check() ? Auth::id() : null,
                'status' => 'pending',
                'subtotal' => $subtotal,
                'tax' => $tax,
                'shipping_cost' => $shippingCost,
                'total' => $total,
                'shipping_address' => $request->shipping_address,
                'payment_method' => $request->payment_method,
                'payment_status' => 'pending',
            ]);

            foreach ($orderItems as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'subtotal' => $item['subtotal'],
                ]);

                $product = Product::find($item['product_id']);
                if ($product) {
                    $product->decrement('stock_quantity', $item['quantity']);
                }
            }

            Cart::where(function ($query) use ($sessionId) {
                if (Auth::check()) {
                    $query->where('user_id', Auth::id());
                } else {
                    $query->where('session_id', $sessionId);
                }
            })->delete();

            return $order;
        });

        // Send email notifications
        $this->sendOrderEmails($order);

        // Create admin notification
        AppNotification::notifyNewOrder($order);

        // Check for low stock on ordered products
        foreach ($order->items as $item) {
            if ($item->product && $item->product->stock_quantity <= $item->product->min_stock_alert) {
                AppNotification::notifyLowStock($item->product);
            }
        }

        return response()->json([
            'order' => $order->load('items.product'),
            'message' => 'Order placed successfully!',
        ], 201);
    }

    private function sendOrderEmails($order)
    {
        try {
            // Get admin email from settings
            $adminEmail = Setting::get('site_email') ?? 'admin@furnitureshop.com';
            
            // Send to customer if logged in
            if ($order->user) {
                Mail::to($order->user->email)->send(new OrderPlaced($order, 'customer'));
            }
            
            // Send to admin
            Mail::to($adminEmail)->send(new OrderPlaced($order, 'admin'));
            
        } catch (\Exception $e) {
            // Log error but don't break the order process
            Log::error('Order email error: ' . $e->getMessage());
        }
    }
}