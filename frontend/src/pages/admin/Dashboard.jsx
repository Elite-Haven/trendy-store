import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/api';
import { getStorageUrl } from '../../services/config';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await adminService.getDashboard();
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      processing: 'bg-blue-100 text-blue-700 border-blue-200',
      shipped: 'bg-purple-100 text-purple-700 border-purple-200',
      delivered: 'bg-green-100 text-green-700 border-green-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const statCards = [
    {
      label: 'Total Sales',
      value: formatCurrency(stats?.total_sales),
      icon: '💰',
      gradient: 'from-green-500 to-emerald-600',
      bgGradient: 'from-green-50 to-emerald-50',
      textColor: 'text-green-600',
    },
    {
      label: 'Total Orders',
      value: stats?.total_orders || 0,
      icon: '📦',
      gradient: 'from-blue-500 to-indigo-600',
      bgGradient: 'from-blue-50 to-indigo-50',
      textColor: 'text-blue-600',
    },
    {
      label: 'Pending Orders',
      value: stats?.pending_orders || 0,
      icon: '⏳',
      gradient: 'from-yellow-500 to-orange-600',
      bgGradient: 'from-yellow-50 to-orange-50',
      textColor: 'text-yellow-600',
    },
    {
      label: 'Products',
      value: stats?.total_products || 0,
      icon: '🏪',
      gradient: 'from-purple-500 to-pink-600',
      bgGradient: 'from-purple-50 to-pink-50',
      textColor: 'text-purple-600',
    },
    {
      label: 'Low Stock',
      value: stats?.low_stock_products || 0,
      icon: '⚠️',
      gradient: 'from-red-500 to-rose-600',
      bgGradient: 'from-red-50 to-rose-50',
      textColor: 'text-red-600',
    },
    {
      label: 'Customers',
      value: stats?.total_customers || 0,
      icon: '👥',
      gradient: 'from-cyan-500 to-teal-600',
      bgGradient: 'from-cyan-50 to-teal-50',
      textColor: 'text-cyan-600',
    },
  ];

  const quickLinks = [
    { to: '/admin/products', icon: '🛍️', label: 'Products', color: 'from-purple-500 to-pink-500' },
    { to: '/admin/orders', icon: '📋', label: 'Orders', color: 'from-blue-500 to-indigo-500' },
    { to: '/admin/categories', icon: '📁', label: 'Categories', color: 'from-green-500 to-emerald-500' },
    { to: '/admin/users', icon: '👤', label: 'Users', color: 'from-cyan-500 to-teal-500' },
    { to: '/admin/coupons', icon: '🎫', label: 'Coupons', color: 'from-yellow-500 to-orange-500' },
    { to: '/admin/banners', icon: '🖼️', label: 'Banners', color: 'from-red-500 to-rose-500' },
    { to: '/admin/inventory', icon: '📊', label: 'Inventory', color: 'from-indigo-500 to-purple-500' },
    { to: '/admin/reviews', icon: '⭐', label: 'Reviews', color: 'from-amber-500 to-yellow-500' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#8B5A2B] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">
              {getGreeting()} 👋
            </h1>
            <p className="text-gray-500 mt-1">Welcome back to your dashboard</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-gray-800">
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <p className="text-gray-500 text-sm">
              {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-6 mb-8">
        {statCards.map((stat, index) => (
          <div 
            key={stat.label}
            className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 group"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className={`w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-gradient-to-br ${stat.bgGradient} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <span className="text-xl sm:text-2xl">{stat.icon}</span>
            </div>
            <p className="text-gray-500 text-xs sm:text-sm font-medium truncate">{stat.label}</p>
            <p className={`text-xl sm:text-2xl font-bold ${stat.textColor} mt-1`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="text-xl">📦</span> Recent Orders
            </h2>
            <Link 
              to="/admin/orders" 
              className="text-[#8B5A2B] hover:text-[#6B4423] text-sm font-medium flex items-center gap-1 transition-colors"
            >
              View All
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Order</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Customer</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats?.recent_orders?.slice(0, 5).map((order, index) => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8B5A2B] to-[#6B4423] flex items-center justify-center text-white text-xs font-bold">
                          {index + 1}
                        </div>
                        <span className="font-semibold text-gray-800">{order.order_number}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="text-gray-600">{order.user?.name || 'Guest'}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-bold text-gray-800">{formatCurrency(order.total)}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {(!stats?.recent_orders || stats.recent_orders.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-5 py-12 text-center">
                      <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                        <span className="text-2xl">📦</span>
                      </div>
                      <p className="text-gray-500">No recent orders</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="text-xl">⚡</span> Quick Links
            </h2>
          </div>
          <div className="p-3">
            <div className="grid grid-cols-2 gap-3">
              {quickLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="group flex flex-col items-center justify-center p-4 rounded-xl border border-gray-100 hover:border-transparent hover:shadow-lg transition-all duration-300 relative overflow-hidden"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${link.color} opacity-0 group-hover:opacity-100 transition-opacity`}></div>
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <span className="text-2xl group-hover:scale-125 transition-transform">{link.icon}</span>
                    <span className="text-xs font-medium text-gray-600 group-hover:text-white text-center">{link.label}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Link 
          to="/admin/analytics" 
          className="bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-2xl p-5 text-white hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Analytics</p>
              <p className="text-2xl font-bold mt-1">View Stats</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <span className="text-2xl">📈</span>
            </div>
          </div>
        </Link>

        <Link 
          to="/admin/notifications" 
          className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-5 text-white hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Notifications</p>
              <p className="text-2xl font-bold mt-1">Check Alerts</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <span className="text-2xl">🔔</span>
            </div>
          </div>
        </Link>

        <Link 
          to="/admin/settings" 
          className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl p-5 text-white hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Settings</p>
              <p className="text-2xl font-bold mt-1">Configure</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <span className="text-2xl">⚙️</span>
            </div>
          </div>
        </Link>

        <Link 
          to="/" 
          target="_blank"
          className="bg-gradient-to-r from-green-500 to-teal-600 rounded-2xl p-5 text-white hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Storefront</p>
              <p className="text-2xl font-bold mt-1">Visit Site</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <span className="text-2xl">🌐</span>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

export default AdminDashboard;