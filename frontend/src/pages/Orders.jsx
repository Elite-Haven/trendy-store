import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Price from '../components/Price';
import { getApiUrl, getStorageUrl } from '../services/config';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState(null);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login to view your orders');
        setLoading(false);
        return;
      }
      try {
        const response = await fetch(getApiUrl('/orders'), {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (!response.ok) throw new Error('Failed to fetch orders');
        const data = await response.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Failed to load orders');
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    if (!trackingNumber.trim()) return;
    setTrackingLoading(true);
    setTrackingOrder(null);
    try {
      const response = await fetch(getApiUrl(`/orders/track/${trackingNumber}`), {
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        const data = await response.json();
        setTrackingOrder(data);
      } else {
        setTrackingOrder({ error: 'Order not found' });
      }
    } catch {
      setTrackingOrder({ error: 'Failed to track order' });
    } finally {
      setTrackingLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', icon: '⏳', label: 'Pending', gradient: 'from-amber-500 to-orange-500' },
      processing: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', icon: '📦', label: 'Processing', gradient: 'from-blue-500 to-indigo-500' },
      shipped: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200', icon: '🚚', label: 'Shipped', gradient: 'from-purple-500 to-pink-500' },
      delivered: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', icon: '✅', label: 'Delivered', gradient: 'from-green-500 to-emerald-500' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', icon: '❌', label: 'Cancelled', gradient: 'from-red-500 to-rose-500' },
    };
    return configs[status] || configs.pending;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-gray-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-20 h-20 border-4 border-[#8B5A2B] rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="mt-6 text-gray-500 font-medium">Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (error && !orders.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 sm:p-10 text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
            <span className="text-5xl">🔐</span>
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Login Required</h2>
          <p className="text-gray-500 mb-8">Please login to view your order history.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/login" className="px-8 py-3.5 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all">
              🔑 Login
            </Link>
            <Link to="/register" className="px-8 py-3.5 bg-white text-[#8B5A2B] border-2 border-[#8B5A2B] rounded-full font-semibold hover:bg-[#8B5A2B] hover:text-white transition-all">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 sm:p-10 text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
            <span className="text-5xl">📦</span>
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">No Orders Yet</h2>
          <p className="text-gray-500 mb-8">You haven't placed any orders yet. Start shopping to see your orders here!</p>
          <Link to="/products" className="px-8 py-3.5 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all inline-block">
            🛍️ Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Header */}
      <div className="relative w-full h-28 sm:h-36 md:h-44 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600" alt="Orders" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40 flex items-center">
          <div className="text-white p-6 md:p-10 max-w-xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">📦 My Orders</h1>
            <p className="text-white/80 text-sm md:text-base">Track and manage all your orders</p>
          </div>
        </div>
      </div>

      {/* Track Order */}
      <div className="max-w-2xl mx-auto px-4 -mt-6 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>🔍</span> Track Your Order
          </h2>
          <form onSubmit={handleTrackOrder} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Enter Order Number"
              className="flex-1 px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#8B5A2B] focus:bg-white transition-all"
            />
            <button
              type="submit"
              disabled={trackingLoading}
              className="px-6 py-3 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
            >
              {trackingLoading ? '...' : 'Track'}
            </button>
          </form>
          {trackingOrder && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              {trackingOrder.error ? (
                <p className="text-red-500 text-center font-medium">{trackingOrder.error}</p>
              ) : (
                <div className="text-center">
                  <p className="text-gray-600">Order <span className="font-bold">{trackingOrder.order_number}</span></p>
                  <p className="text-xl font-bold text-[#8B5A2B] mt-1 capitalize">{trackingOrder.status}</p>
                  <div className="flex justify-center items-center gap-1 sm:gap-2 mt-4 overflow-x-auto">
                    {['pending', 'processing', 'shipped', 'delivered'].map((step, i) => {
                      const steps = ['pending', 'processing', 'shipped', 'delivered'];
                      const currentIndex = steps.indexOf(trackingOrder.status);
                      const isActive = i <= currentIndex;
                      return (
                        <div key={step} className="flex items-center">
                          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold ${isActive ? 'bg-[#8B5A2B] text-white' : 'bg-gray-200 text-gray-500'}`}>
                            {i + 1}
                          </div>
                          {i < 3 && (
                            <div className={`w-4 sm:w-8 h-1 ${isActive ? 'bg-[#8B5A2B]' : 'bg-gray-200'}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1 px-1">
                    <span>Pending</span>
                    <span>Processing</span>
                    <span>Shipped</span>
                    <span>Delivered</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
          {[
            { label: 'Total Orders', value: stats.total, icon: '📋', color: 'from-[#8B5A2B] to-[#6B4423]' },
            { label: 'Pending', value: stats.pending, icon: '⏳', color: 'from-amber-500 to-orange-500' },
            { label: 'Processing', value: stats.processing, icon: '📦', color: 'from-blue-500 to-indigo-500' },
            { label: 'Shipped', value: stats.shipped, icon: '🚚', color: 'from-purple-500 to-pink-500' },
            { label: 'Delivered', value: stats.delivered, icon: '✅', color: 'from-green-500 to-emerald-500' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm hover:shadow-lg transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs sm:text-sm">{stat.label}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
                </div>
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-xl text-white shadow-lg`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="max-w-7xl mx-auto px-4 pb-8 sm:pb-12">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
          <span>🛒</span> All Orders
        </h2>
        
        <div className="space-y-4 sm:space-y-6">
          {orders.map((order, index) => {
            const statusConfig = getStatusConfig(order.status);
            return (
              <div 
                key={order.id}
                className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden animate-slideUp"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {/* Order Header */}
                <div className="bg-gradient-to-r from-gray-50 to-white p-4 sm:p-6 border-b border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${statusConfig.gradient} flex items-center justify-center text-2xl text-white shadow-lg`}>
                        {statusConfig.icon}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg sm:text-xl text-gray-800">Order #{order.order_number}</h3>
                        <p className="text-gray-500 text-sm flex items-center gap-2">
                          <span>📅</span> {formatDate(order.created_at)} at {formatTime(order.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-2 rounded-full text-sm font-bold ${statusConfig.bg} ${statusConfig.text}`}>
                        {statusConfig.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Body */}
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Items Preview */}
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-3">
                        {order.items?.slice(0, 3).map((item, i) => (
                          <div key={i} className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gray-100 border-2 border-white overflow-hidden shadow-md">
                            {item.product?.images?.[0] ? (
                              <img src={item.product.images[0].startsWith('http') ? item.product.images[0] : getStorageUrl(item.product.images[0])} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xl">🛋️</div>
                            )}
                          </div>
                        ))}
                        {order.items?.length > 3 && (
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#8B5A2B] text-white flex items-center justify-center text-sm font-bold border-2 border-white">
                            +{order.items.length - 3}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{order.items?.length || 0} items</p>
                        <p className="text-gray-500 text-sm capitalize">{order.payment_method}</p>
                      </div>
                    </div>

                    {/* Total & Actions */}
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Total</p>
                        <p className="text-xl sm:text-2xl font-bold text-[#8B5A2B]">${parseFloat(order.total).toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)}
                        className="px-4 sm:px-6 py-2.5 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:scale-105 transition-all"
                      >
                        {selectedOrder === order.id ? 'Hide' : 'View'} Details
                      </button>
                    </div>
                  </div>

                  {/* Order Details */}
                  {selectedOrder === order.id && (
                    <div className="mt-6 pt-6 border-t border-gray-100 animate-fadeIn">
                      <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <span>🛍️</span> Order Items
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                        {order.items?.map((item) => (
                          <div key={item.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl">
                            <div className="w-12 h-12 bg-white rounded-lg overflow-hidden flex-shrink-0">
                              {item.product?.images?.[0] ? (
                                <img src={item.product.images[0].startsWith('http') ? item.product.images[0] : getStorageUrl(item.product.images[0])} alt={item.product?.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-xl">🛋️</div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-800 text-sm truncate">{item.product?.name}</p>
                              <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                            </div>
                            <span className="font-bold text-[#8B5A2B] text-sm">${parseFloat(item.subtotal).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-4 rounded-xl">
                          <h5 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                            <span>📍</span> Shipping Address
                          </h5>
                          <p className="text-gray-600 text-sm whitespace-pre-line">{order.shipping_address}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl">
                          <h5 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                            <span>💳</span> Payment Info
                          </h5>
                          <div className="space-y-1 text-sm text-gray-600">
                            <p><span className="font-medium">Method:</span> <span className="capitalize">{order.payment_method}</span></p>
                            <p><span className="font-medium">Status:</span> <span className={`capitalize font-medium ${order.payment_status === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>{order.payment_status}</span></p>
                            <p><span className="font-medium">Subtotal:</span> ${parseFloat(order.subtotal).toFixed(2)}</p>
                            <p><span className="font-medium">Shipping:</span> ${parseFloat(order.shipping_cost || 0).toFixed(2)}</p>
                            <p><span className="font-medium">Tax:</span> ${parseFloat(order.tax || 0).toFixed(2)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Orders;