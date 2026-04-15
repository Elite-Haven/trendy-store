<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New Order Received</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc3545; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border: 1px solid #ddd; }
        .order-info { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .order-item { border-bottom: 1px solid #eee; padding: 10px 0; }
        .total { font-size: 18px; font-weight: bold; color: #dc3545; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; }
        .btn { background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🔔 New Order Received!</h1>
    </div>
    <div class="content">
        <p>A new order has been placed on your store.</p>
        
        <div class="order-info">
            <h3>Order Details</h3>
            <p><strong>Order Number:</strong> {{ $order->order_number }}</p>
            <p><strong>Date:</strong> {{ $order->created_at->format('F j, Y, g:i A') }}</p>
            <p><strong>Customer:</strong> {{ $order->user->name ?? 'Guest' }} ({{ $order->user->email ?? 'N/A' }})</p>
            <p><strong>Payment Method:</strong> {{ ucfirst($order->payment_method) }}</p>
            <p><strong>Payment Status:</strong> {{ ucfirst($order->payment_status) }}</p>
        </div>
        
        <h3>Order Items</h3>
        @foreach($order->items as $item)
        <div class="order-item">
            <p><strong>{{ $item->product->name ?? 'Product' }}</strong></p>
            <p>Quantity: {{ $item->quantity }} × ${{ number_format($item->unit_price, 2) }}</p>
            <p>Subtotal: ${{ number_format($item->subtotal, 2) }}</p>
        </div>
        @endforeach
        
        <div class="order-info">
            <p>Subtotal: ${{ number_format($order->subtotal, 2) }}</p>
            <p>Tax: ${{ number_format($order->tax, 2) }}</p>
            <p>Shipping: ${{ number_format($order->shipping_cost, 2) }}</p>
            <p class="total">Total: ${{ number_format($order->total, 2) }}</p>
        </div>
        
        <p>Shipping Address:</p>
        <p>{{ $order->shipping_address }}</p>
        
        <p style="margin-top: 30px;">
            <a href="{{ url('/admin/orders') }}" class="btn">View in Admin Panel</a>
        </p>
    </div>
    <div class="footer">
        <p>Furniture Shop Admin</p>
    </div>
</body>
</html>
