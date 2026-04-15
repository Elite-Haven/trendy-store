import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore } from '../stores/cartStore';
import { useAuthStore } from '../stores/authStore';
import { useSettingsStore } from '../stores/settingsStore';
import { orderService } from '../services/api';
import Price from '../components/Price';
import { getStorageUrl } from '../services/config';

function Checkout() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { items, getTotal, clearCart, sessionId } = useCartStore();
  const { settings } = useSettingsStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    first_name: user?.name?.split(' ')[0] || '',
    last_name: user?.name?.split(' ').slice(1).join(' ') || '',
    email: user?.email || '',
    phone: user?.phone || '',
    shipping_address: '',
    city: '',
    country: 'Pakistan',
    zip_code: '',
    payment_method: 'cod',
    notes: '',
  });

  const total = getTotal();
  const shippingCost = settings?.shipping_cost ? parseFloat(settings.shipping_cost) : 50;
  const freeShippingThreshold = settings?.free_shipping_threshold ? parseFloat(settings.free_shipping_threshold) : 500;
  const taxRate = settings?.tax_rate ? parseFloat(settings.tax_rate) / 100 : 0.1;
  
  const tax = total * taxRate;
  const shipping = total > freeShippingThreshold ? 0 : shippingCost;
  const grandTotal = total + tax + shipping;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    
    setError('');
    setIsSubmitting(true);

    try {
      const orderData = {
        shipping_address: `${formData.first_name} ${formData.last_name}\n${formData.shipping_address}\n${formData.city}, ${formData.country} ${formData.zip_code}\nPhone: ${formData.phone}\nEmail: ${formData.email}`,
        payment_method: formData.payment_method,
        notes: formData.notes,
        session_id: sessionId,
      };

      const response = await orderService.createOrder(orderData);
      
      if (response.data.order) {
        await clearCart();
        setStep(3);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 sm:p-10 text-center animate-fadeIn">
          <div className="relative inline-block mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
              <span className="text-5xl">🔐</span>
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#8B5A2B] rounded-full flex items-center justify-center text-white text-xl animate-bounce">→</div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-gray-800">Login Required</h2>
          <p className="text-gray-500 mb-8">Please login to complete your purchase and manage your orders.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/login" className="px-8 py-3.5 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300">
              🔑 Login Now
            </Link>
            <Link to="/register" className="px-8 py-3.5 bg-white text-[#8B5A2B] border-2 border-[#8B5A2B] rounded-full font-semibold hover:bg-[#8B5A2B] hover:text-white transition-all duration-300">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0 && step !== 3) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 sm:p-10 text-center animate-fadeIn">
          <div className="relative inline-block mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
              <span className="text-5xl">🛒</span>
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-gray-800">Your Cart is Empty</h2>
          <p className="text-gray-500 mb-8">Add some amazing products to your cart before checking out.</p>
          <Link to="/products" className="px-8 py-3.5 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 inline-block">
            🛍️ Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const steps = [
    { num: 1, label: 'Shipping', icon: '📍' },
    { num: 2, label: 'Payment', icon: '💳' },
    { num: 3, label: 'Complete', icon: '✅' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 animate-fadeIn">
      {/* Header */}
      <div className="relative w-full h-28 sm:h-36 md:h-44 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Checkout" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40 flex items-center">
          <div className="text-white p-6 md:p-10 max-w-xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">✨ Checkout</h1>
            <p className="text-white/80 text-sm md:text-base">Complete your order securely</p>
          </div>
        </div>
      </div>

      {/* Steps Indicator */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between bg-white rounded-2xl p-4 sm:p-6 shadow-lg">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center flex-1">
              <div className={`flex flex-col sm:flex-row items-center gap-2 ${step >= s.num ? 'text-[#8B5A2B]' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 ${
                  step > s.num 
                    ? 'bg-green-500 text-white' 
                    : step === s.num 
                      ? 'bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white shadow-lg' 
                      : 'bg-gray-100'
                }`}>
                  {step > s.num ? '✓' : s.icon}
                </div>
                <span className="hidden sm:inline font-semibold">{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 sm:mx-4 rounded-full transition-all duration-500 ${step > s.num ? 'bg-green-500' : 'bg-gray-200'}`}></div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-8 sm:pb-12">
        {step === 3 ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl shadow-2xl p-8 sm:p-12 text-center animate-zoomIn">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center">
                <span className="text-6xl">🎉</span>
              </div>
              <div className="w-20 h-20 mx-auto -mt-16 mb-4 bg-green-500 rounded-full flex items-center justify-center animate-bounce">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-gray-800">Order Placed Successfully! 🎊</h2>
              <p className="text-gray-500 mb-8 max-w-md mx-auto">Thank you for your order! We've sent a confirmation email with your order details.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/orders" className="px-8 py-3.5 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300">
                  📋 View Orders
                </Link>
                <Link to="/products" className="px-8 py-3.5 bg-white text-[#8B5A2B] border-2 border-[#8B5A2B] rounded-full font-semibold hover:bg-[#8B5A2B] hover:text-white transition-all duration-300">
                  🛍️ Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">
              {/* Main Form */}
              <div className="lg:col-span-2 space-y-6">
                {step === 1 && (
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-xl flex items-center justify-center text-white text-xl">📍</div>
                      <h3 className="text-xl font-bold text-gray-800">Shipping Information</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">First Name *</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">👤</span>
                          <input
                            type="text"
                            name="first_name"
                            value={formData.first_name}
                            onChange={handleInputChange}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all"
                            placeholder="John"
                            required
                          />
                        </div>
                      </div>
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name *</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">👤</span>
                          <input
                            type="text"
                            name="last_name"
                            value={formData.last_name}
                            onChange={handleInputChange}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all"
                            placeholder="Doe"
                            required
                          />
                        </div>
                      </div>
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">📧</span>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all"
                            placeholder="john@example.com"
                            required
                          />
                        </div>
                      </div>
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Phone *</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">📱</span>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all"
                            placeholder="+92 300 1234567"
                            required
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Full Address *</label>
                      <div className="relative">
                        <span className="absolute left-4 top-4 text-gray-400">🏠</span>
                        <textarea
                          name="shipping_address"
                          value={formData.shipping_address}
                          onChange={handleInputChange}
                          className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all resize-none"
                          rows={3}
                          placeholder="House #123, Street 4, Phase 2, Model Town"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-6">
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">City *</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🏙️</span>
                          <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all"
                            placeholder="Lahore"
                            required
                          />
                        </div>
                      </div>
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Country *</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🌍</span>
                          <input
                            type="text"
                            name="country"
                            value={formData.country}
                            onChange={handleInputChange}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all"
                            placeholder="Pakistan"
                            required
                          />
                        </div>
                      </div>
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Zip Code</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">📮</span>
                          <input
                            type="text"
                            name="zip_code"
                            value={formData.zip_code}
                            onChange={handleInputChange}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all"
                            placeholder="54000"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-xl flex items-center justify-center text-white text-xl">💳</div>
                        <h3 className="text-xl font-bold text-gray-800">Payment Method</h3>
                      </div>
                      
                      <div className="space-y-4">
                        {[
                          { id: 'cod', name: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive your order', color: 'from-green-500 to-emerald-600' },
                          { id: 'bank', name: 'Bank Transfer', icon: '🏦', desc: 'Transfer to our bank account', color: 'from-blue-500 to-indigo-600' },
                          { id: 'card', name: 'Credit/Debit Card', icon: '💳', desc: 'Pay securely with your card', color: 'from-purple-500 to-pink-600' },
                        ].map((method, index) => (
                          <label 
                            key={method.id}
                            className={`flex items-center p-5 border-2 rounded-2xl cursor-pointer transition-all duration-300 hover:shadow-lg ${
                              formData.payment_method === method.id 
                                ? 'border-[#8B5A2B] bg-[#8B5A2B]/5 shadow-md' 
                                : 'border-gray-200 hover:border-[#8B5A2B]/50'
                            }`}
                            style={{ animationDelay: `${index * 0.1}s` }}
                          >
                            <input
                              type="radio"
                              name="payment_method"
                              value={method.id}
                              checked={formData.payment_method === method.id}
                              onChange={handleInputChange}
                              className="hidden"
                            />
                            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${method.color} flex items-center justify-center text-2xl text-white shadow-lg`}>
                              {method.icon}
                            </div>
                            <div className="flex-1 ml-4">
                              <p className="font-bold text-gray-800">{method.name}</p>
                              <p className="text-sm text-gray-500">{method.desc}</p>
                            </div>
                            <div className={`w-6 h-6 rounded-full border-3 flex items-center justify-center ${
                              formData.payment_method === method.id 
                                ? 'border-[#8B5A2B] bg-[#8B5A2B]' 
                                : 'border-gray-300'
                            }`}>
                              {formData.payment_method === method.id && (
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7"></path>
                                </svg>
                              )}
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white text-xl">📝</div>
                        <h3 className="text-xl font-bold text-gray-800">Order Notes (Optional)</h3>
                      </div>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all resize-none"
                        rows={3}
                        placeholder="Any special instructions for your order..."
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 p-4 rounded-xl animate-slideDown">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">⚠️</span>
                      <span className="text-red-700 font-medium">{error}</span>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4">
                  {step === 2 && (
                    <button
                      type="button"
                      onClick={() => { setStep(1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="px-8 py-4 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-bold hover:border-gray-300 hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
                    >
                      ← Back
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-4 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-xl font-bold text-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Processing...
                      </>
                    ) : step === 1 ? (
                      <>
                        Continue to Payment
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"></path>
                        </svg>
                      </>
                    ) : (
                      <>
                        <span>Place Order</span>
                        <span className="text-lg">•</span>
                        <span className="text-2xl font-bold">${grandTotal.toFixed(2)}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 sticky top-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-xl flex items-center justify-center text-white text-xl">📦</div>
                    <h3 className="text-xl font-bold text-gray-800">Order Summary</h3>
                  </div>
                  
                  <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                    {items.map((item, index) => (
                      <div 
                        key={item.id} 
                        className="flex gap-3 animate-slideUp"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <div className="w-16 h-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden flex-shrink-0 relative">
                          {item.product?.images?.[0] ? (
                            <img src={item.product.images[0].startsWith('http') ? item.product.images[0] : getStorageUrl(item.product.images[0])} alt={item.product.name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl text-gray-300">🛋️</div>
                          )}
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#8B5A2B] text-white text-xs font-bold rounded-full flex items-center justify-center">
                            {item.quantity}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm line-clamp-2">{item.product?.name}</p>
                          <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                        </div>
                        <span className="font-bold text-[#8B5A2B]">${((item.product?.price || 0) * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t-2 border-dashed border-gray-200 pt-4 space-y-3">
                    <div className="flex justify-between text-gray-600">
                      <span className="flex items-center gap-2">📦 Subtotal</span>
                      <span className="font-semibold">${total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span className="flex items-center gap-2">🚚 Shipping</span>
                      <span className={shipping === 0 ? 'text-green-600 font-bold' : ''}>
                        {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span className="flex items-center gap-2">🧾 Tax ({(taxRate * 100).toFixed(0)}%)</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="border-t-2 border-dashed border-gray-200 pt-4 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-gray-700">Total</span>
                      <span className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] bg-clip-text text-transparent">
                        ${grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {shipping === 0 && (
                    <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🎉</span>
                        <div>
                          <p className="text-green-800 font-semibold text-sm">FREE Shipping Applied!</p>
                          <p className="text-green-600 text-xs">You saved ${shippingCost.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <div className="flex items-center justify-center gap-4 sm:gap-6 text-xs text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">🔒</span>
                        <span className="hidden sm:inline">Secure</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">🛡️</span>
                        <span className="hidden sm:inline">Safe</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">⚡</span>
                        <span className="hidden sm:inline">Fast</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Checkout;