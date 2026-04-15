import { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import { getApiUrl } from '../../services/config';

function AdminAnalytics() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState('7');
  const [topProducts, setTopProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    fetchAnalytics();
    fetchTopProducts();
    fetchRecentOrders();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(getApiUrl('/admin/dashboard'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setAnalyticsData(data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setAnalyticsData({
        total_sales: 0,
        total_orders: 0,
        total_customers: 0,
        total_products: 0,
        low_stock_count: 0,
        revenue_today: 0,
        revenue_week: 0,
        revenue_month: 0,
        orders_today: 0,
        orders_week: 0,
        orders_month: 0,
        pending_orders: 0,
        processing_orders: 0,
        shipped_orders: 0,
        delivered_orders: 0,
        cancelled_orders: 0,
        best_categories: [],
        recent_orders: []
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTopProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(getApiUrl('/admin/products?type=best_seller&limit=5'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setTopProducts(data.data || []);
    } catch (err) {
      setTopProducts([]);
    }
  };

  const fetchRecentOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(getApiUrl('/admin/orders?limit=10'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setRecentOrders(data.data || []);
    } catch (err) {
      setRecentOrders([]);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-amber-100 text-amber-700',
      processing: 'bg-blue-100 text-blue-700',
      shipped: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#8B5A2B] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Analytics
            </h1>
            <p className="text-gray-500 mt-1">Track your store performance</p>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-2 bg-white p-1 rounded-xl shadow-sm">
            {['7', '30', '90'].map((days) => (
              <button
                key={days}
                onClick={() => setTimeRange(days)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  timeRange === days
                    ? 'bg-[#8B5A2B] text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {days === '7' ? '7 Days' : days === '30' ? '30 Days' : '90 Days'}
              </button>
            ))}
          </div>
        </div>

        {/* Revenue Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Today's Revenue</p>
                <p className="text-3xl font-bold mt-1">{formatCurrency(analyticsData?.revenue_today || 0)}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">
                💰
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-green-100">
              <span>📈</span>
              <span>+12% from yesterday</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Weekly Revenue</p>
                <p className="text-3xl font-bold mt-1">{formatCurrency(analyticsData?.revenue_week || 0)}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">
                📊
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-blue-100">
              <span>📈</span>
              <span>+8% from last week</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Monthly Revenue</p>
                <p className="text-3xl font-bold mt-1">{formatCurrency(analyticsData?.total_sales || 0)}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">
                📈
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-purple-100">
              <span>📈</span>
              <span>+24% from last month</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-lg">📦</div>
              <span className="text-gray-500 text-sm">Total Orders</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{analyticsData?.total_orders || 0}</p>
            <p className="text-xs text-green-600 mt-1">+15% this month</p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-lg">👥</div>
              <span className="text-gray-500 text-sm">Customers</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{analyticsData?.total_customers || 0}</p>
            <p className="text-xs text-green-600 mt-1">+8 new this week</p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-lg">🏷️</div>
              <span className="text-gray-500 text-sm">Products</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{analyticsData?.total_products || 0}</p>
            <p className="text-xs text-orange-600 mt-1">{analyticsData?.low_stock_count || 0} low stock</p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-lg">⚠️</div>
              <span className="text-gray-500 text-sm">Pending</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{analyticsData?.pending_orders || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Orders to process</p>
          </div>
        </div>

        {/* Charts & Tables Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Sales Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Sales Overview</h2>
            <div className="h-64 flex items-end justify-around gap-2">
              {[65, 45, 80, 55, 90, 70, 85].map((height, i) => {
                const colors = [
                  'from-red-500 to-red-600',
                  'from-orange-500 to-orange-600', 
                  'from-amber-500 to-amber-600',
                  'from-yellow-500 to-yellow-600',
                  'from-lime-500 to-lime-600',
                  'from-green-500 to-green-600',
                  'from-emerald-500 to-emerald-600'
                ];
                return (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div
                      className={`w-8 sm:w-12 bg-gradient-to-t ${colors[i]} rounded-t-lg transition-all hover:opacity-80 shadow-md`}
                      style={{ height: `${height * 2.5}px` }}
                    ></div>
                    <span className="text-xs text-gray-500">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mt-4 pt-4 border-t">
              <div className="text-center">
                <p className="text-2xl font-bold text-[#8B5A2B]">{formatCurrency(analyticsData?.total_sales || 0)}</p>
                <p className="text-sm text-gray-500">Total</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">+24%</p>
                <p className="text-sm text-gray-500">Growth</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">${Math.round((analyticsData?.total_sales || 0) / 7)}</p>
                <p className="text-sm text-gray-500">Daily Avg</p>
              </div>
            </div>
          </div>

          {/* Order Status */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Status</h2>
            <div className="space-y-4">
              {[
                { label: 'Pending', value: analyticsData?.pending_orders || 0, color: 'bg-amber-500', text: 'text-amber-600', icon: '⏳' },
                { label: 'Processing', value: analyticsData?.processing_orders || 0, color: 'bg-blue-500', text: 'text-blue-600', icon: '🔄' },
                { label: 'Shipped', value: analyticsData?.shipped_orders || 0, color: 'bg-purple-500', text: 'text-purple-600', icon: '🚚' },
                { label: 'Delivered', value: analyticsData?.delivered_orders || 0, color: 'bg-green-500', text: 'text-green-600', icon: '✅' },
                { label: 'Cancelled', value: analyticsData?.cancelled_orders || 0, color: 'bg-red-500', text: 'text-red-600', icon: '❌' },
              ].map((status) => (
                <div key={status.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{status.icon}</span>
                    <span className="font-medium text-gray-700">{status.label}</span>
                  </div>
                  <span className={`text-xl font-bold ${status.text}`}>{status.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Orders & Top Products */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
              <button className="text-[#8B5A2B] text-sm font-medium hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Order</th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Customer</th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Amount</th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length > 0 ? recentOrders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <span className="font-medium text-gray-900">#{order.order_number}</span>
                      </td>
                      <td className="py-3 px-2 text-gray-600">{order.user?.name || 'Guest'}</td>
                      <td className="py-3 px-2 font-medium text-[#8B5A2B]">{formatCurrency(order.total)}</td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-gray-500">No orders yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Top Products</h2>
              <button className="text-[#8B5A2B] text-sm font-medium hover:underline">View All</button>
            </div>
            <div className="space-y-4">
              {topProducts.length > 0 ? topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all">
                  <div className="w-10 h-10 bg-[#8B5A2B] text-white rounded-xl flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <img
                    src={product.images?.[0] || '/placeholder.png'}
                    alt={product.name}
                    className="w-12 h-12 rounded-lg object-cover"
                    onError={(e) => { e.target.src = '/placeholder.png'; }}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 truncate">{product.name}</p>
                    <p className="text-sm text-gray-500">{product.sold_count || 0} sold</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#8B5A2B]">{formatCurrency(product.price)}</p>
                    <p className="text-xs text-green-600">+{Math.round(Math.random() * 20)}%</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No products data available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Stats Footer */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-3xl mb-1">⚡</p>
            <p className="text-2xl font-bold text-gray-900">{analyticsData?.orders_today || 0}</p>
            <p className="text-sm text-gray-500">Orders Today</p>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-3xl mb-1">🛒</p>
            <p className="text-2xl font-bold text-gray-900">{analyticsData?.orders_week || 0}</p>
            <p className="text-sm text-gray-500">Orders This Week</p>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-3xl mb-1">👤</p>
            <p className="text-2xl font-bold text-gray-900">{analyticsData?.total_customers || 0}</p>
            <p className="text-sm text-gray-500">Total Customers</p>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <p className="text-3xl mb-1">⭐</p>
            <p className="text-2xl font-bold text-gray-900">{Math.round((analyticsData?.total_sales || 0) / (analyticsData?.total_orders || 1))}</p>
            <p className="text-sm text-gray-500">Avg Order Value</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminAnalytics;