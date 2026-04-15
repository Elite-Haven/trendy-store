import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../stores/cartStore';
import { useSettingsStore } from '../stores/settingsStore';
import Price from '../components/Price';
import { getStorageUrl } from '../services/config';

function Cart() {
  const navigate = useNavigate();
  const { items, fetchCart, updateItem, removeItem, getTotal, clearCart } = useCartStore();
  const { settings } = useSettingsStore();
  const [isUpdating, setIsUpdating] = useState({});

  const heroSlides = [
    <div key="1" className="relative h-32 sm:h-40 md:h-48 lg:h-56 w-full">
      <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Cart" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40 flex items-center">
        <div className="text-white p-6 md:p-10 max-w-xl">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🛒 Your Shopping Cart</h1>
          <p className="text-white/80 text-sm md:text-base">Review and manage your items</p>
        </div>
      </div>
    </div>,
  ];

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const total = getTotal();
  const shippingCost = settings?.shipping_cost ? parseFloat(settings.shipping_cost) : 50;
  const freeShippingThreshold = settings?.free_shipping_threshold ? parseFloat(settings.free_shipping_threshold) : 500;
  const taxRate = settings?.tax_rate ? parseFloat(settings.tax_rate) / 100 : 0.1;
  
  const shipping = total > freeShippingThreshold ? 0 : shippingCost;
  const tax = total * taxRate;
  const grandTotal = total + shipping + tax;
  const amountToFreeShipping = freeShippingThreshold - total;

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) {
      if (confirm('Remove this item from cart?')) {
        removeItem(itemId);
      }
      return;
    }
    setIsUpdating(prev => ({ ...prev, [itemId]: true }));
    try {
      await updateItem(itemId, newQuantity);
    } finally {
      setIsUpdating(prev => ({ ...prev, [itemId]: false }));
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 animate-fadeIn">
        <div className="relative h-48 sm:h-56 md:h-64 lg:h-72 w-full">
          <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Cart" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40 flex items-center justify-center">
            <div className="text-center text-white p-6">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🛒 Shopping Cart</h1>
              <p className="text-sm sm:text-base text-white/90">Your cart is empty</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-center py-16 md:py-24">
          <div className="text-center max-w-md mx-auto px-6">
            <div className="relative inline-block mb-6">
              <div className="w-28 h-28 mx-auto bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                <span className="text-6xl">🛒</span>
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-white text-lg animate-bounce">+</div>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-gray-800">Your Cart is Empty</h2>
            <p className="text-gray-500 mb-8 text-sm sm:text-base">Looks like you haven't added any items to your cart yet. Start shopping to fill it up!</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/products" className="px-8 py-3.5 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300">
                🛍️ Start Shopping
              </Link>
              <Link to="/" className="px-8 py-3.5 bg-white text-[#8B5A2B] border-2 border-[#8B5A2B] rounded-full font-semibold hover:bg-[#8B5A2B] hover:text-white transition-all duration-300">
                🏠 Go Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 animate-fadeIn">
      {/* Header */}
      <div className="relative w-full">
        <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Cart" className="w-full h-32 sm:h-40 md:h-48 lg:h-56 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40 flex items-center">
          <div className="text-white p-6 md:p-10 max-w-xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🛒 Your Shopping Cart</h1>
            <p className="text-white/80 text-sm md:text-base">{items.length} item{items.length !== 1 && 's'} in your cart</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10">
        {/* Free Shipping Progress */}
        {shipping > 0 && (
          <div className="mb-8 bg-white rounded-2xl p-5 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">🚚 Free Shipping Progress</span>
              <span className="text-sm font-bold text-[#8B5A2B]">${amountToFreeShipping.toFixed(2)} more!</span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-full transition-all duration-500 relative"
                style={{ width: `${Math.min((total / freeShippingThreshold) * 100, 100)}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-md"></div>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">Add ${amountToFreeShipping.toFixed(2)} more for FREE shipping!</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => (
              <div 
                key={item.id} 
                className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 shadow-sm hover:shadow-xl transition-all duration-300 animate-slideUp"
                style={{animationDelay: `${index * 0.05}s`}}
              >
                {/* Product Image */}
                <div className="w-full sm:w-28 md:w-32 h-40 sm:h-28 md:h-32 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden flex-shrink-0 relative group">
                  {item.product?.images && item.product.images[0] ? (
                    <img
                      src={item.product.images[0].startsWith('http') ? item.product.images[0] : getStorageUrl(item.product.images[0])}
                      alt={item.product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">🛋️</div>
                  )}
                  {/* Remove button overlay */}
                  <button
                    onClick={() => { if (confirm('Remove this item?')) removeItem(item.id); }}
                    className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>

                {/* Product Details */}
                <div className="flex-1 min-w-0 w-full">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div className="min-w-0">
                      <Link to={`/products/${item.product?.slug}`} className="font-bold text-lg text-gray-800 hover:text-[#8B5A2B] transition-colors line-clamp-2">
                        {item.product?.name}
                      </Link>
                      <p className="text-gray-500 text-sm mt-1 flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        In Stock
                      </p>
                      <Price amount={item.product?.price} className="text-gray-500 mt-2" />
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-bold text-xl text-[#8B5A2B]">${((item.product?.price || 0) * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1 bg-gray-50 rounded-xl p-1">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={isUpdating[item.id]}
                        className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:border-[#8B5A2B] hover:text-[#8B5A2B] transition-all disabled:opacity-50"
                      >
                        −
                      </button>
                      <span className="w-14 text-center font-bold text-lg">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={isUpdating[item.id]}
                        className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:border-[#8B5A2B] hover:text-[#8B5A2B] transition-all disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => { if (confirm('Remove this item?')) removeItem(item.id); }}
                      className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Continue Shopping */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
              <Link 
                to="/products" 
                className="inline-flex items-center gap-2 text-[#8B5A2B] hover:text-[#6B4423] font-semibold transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Continue Shopping
              </Link>
              <button
                onClick={() => { if (confirm('Clear all items from cart?')) clearCart(); }}
                className="text-gray-500 hover:text-red-500 text-sm font-medium flex items-center gap-1.5 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear Cart
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 sticky top-6 shadow-lg animate-slideLeft">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-[#8B5A2B] to-[#6B4423] rounded-xl flex items-center justify-center text-white text-xl">📋</div>
                <h3 className="text-xl font-bold text-gray-800">Order Summary</h3>
              </div>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span className="flex items-center gap-2">
                    <span>📦</span> Subtotal
                  </span>
                  <span className="font-semibold">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span className="flex items-center gap-2">
                    <span>🚚</span> Shipping
                  </span>
                  <span className={shipping === 0 ? 'text-green-600 font-bold' : ''}>
                    {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span className="flex items-center gap-2">
                    <span>🧾</span> Tax ({(taxRate * 100).toFixed(0)}%)
                  </span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                {items.length > 0 && (
                  <div className="flex justify-between text-gray-500 text-sm">
                    <span>Items</span>
                    <span>{items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                  </div>
                )}
              </div>
              
              <div className="border-t-2 border-dashed border-gray-200 pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-700">Grand Total</span>
                  <div className="text-right">
                    <span className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] bg-clip-text text-transparent">${grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Free Shipping Success */}
              {shipping === 0 && (
                <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-xl">🎉</div>
                    <div>
                      <p className="text-green-800 font-semibold text-sm">FREE Shipping Applied!</p>
                      <p className="text-green-600 text-xs">You saved ${shippingCost.toFixed(2)} on shipping</p>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-xl font-bold text-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              {/* Trust Badges */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-center justify-center gap-4 sm:gap-6 text-xs text-gray-500">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg">🔒</span>
                    <span className="hidden sm:inline">Secure</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg">🛡️</span>
                    <span className="hidden sm:inline">Warranty</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg">↩️</span>
                    <span className="hidden sm:inline">Returns</span>
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-400 mb-2">We accept</p>
                <div className="flex items-center justify-center gap-2 text-xl">
                  💳 💵 🏦
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;