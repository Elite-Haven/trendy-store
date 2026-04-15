import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import Price from '../components/Price';
import { getApiUrl, getStorageUrl } from '../services/config';

function Dashboard() {
  const { user, updateProfile, logout, isLoading: authLoading, isInitialized } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [editingProfile, setEditingProfile] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState(null);

  const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
  const currentUser = user || storedUser;

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!isInitialized || authLoading) return;
      setOrdersLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) { setOrders([]); setOrdersLoading(false); return; }
        const response = await fetch(getApiUrl('/orders'), {
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        });
        if (response.ok) {
          const data = await response.json();
          setOrders(Array.isArray(data) ? data.slice(0, 5) : []);
        } else { setOrders([]); }
      } catch (err) { setOrders([]); } finally { setOrdersLoading(false); }
    };
    const timer = setTimeout(fetchOrders, 500);
    return () => clearTimeout(timer);
  }, [isInitialized, authLoading]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const success = await updateProfile(formData);
    if (success) { setSuccess('Profile updated successfully!'); setEditingProfile(false); }
    else { setError('Failed to update profile'); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (passwordData.password !== passwordData.password_confirmation) { setError('Passwords do not match'); return; }
    if (passwordData.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    try {
      const response = await fetch(getApiUrl('/auth/change-password'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify(passwordData),
      });
      if (response.ok) { setSuccess('Password changed successfully!'); setPasswordData({ current_password: '', password: '', password_confirmation: '' }); }
      else { const data = await response.json(); setError(data.message || 'Failed to change password'); }
    } catch { setError('Failed to change password'); }
  };

  const handleLogout = () => { logout(); window.location.href = '/'; };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { bg: 'bg-amber-100', text: 'text-amber-700', icon: '⏳', label: 'Pending' },
      processing: { bg: 'bg-blue-100', text: 'text-blue-700', icon: '📦', label: 'Processing' },
      shipped: { bg: 'bg-purple-100', text: 'text-purple-700', icon: '🚚', label: 'Shipped' },
      delivered: { bg: 'bg-green-100', text: 'text-green-700', icon: '✅', label: 'Delivered' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-700', icon: '❌', label: 'Cancelled' },
    };
    return configs[status] || configs.pending;
  };

  const menuItems = [
    { id: 'profile', icon: '👤', label: 'My Profile' },
    { id: 'orders', icon: '📦', label: 'My Orders' },
    { id: 'password', icon: '🔐', label: 'Change Password' },
    { id: 'logout', icon: '🚪', label: 'Logout', action: handleLogout, isLogout: true },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Header Banner */}
      <div className="relative w-full h-48 sm:h-56 md:h-64 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" 
            alt="Dashboard" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
        </div>
        <div className="absolute top-10 left-10 w-16 h-16 border-2 border-white/20 rounded-full animate-pulse" />
        <div className="absolute bottom-10 right-20 w-20 h-20 border-2 border-white/10 rounded-full animate-pulse" style={{animationDelay: '1s'}} />
        
        <div className="relative z-10 flex items-center h-full p-6 md:p-10">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center text-white text-4xl sm:text-5xl font-bold ring-4 ring-white/30">
              {currentUser?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2">
                Welcome back, {currentUser?.name?.split(' ')[0]}! 👋
              </h1>
              <p className="text-white/80 text-sm md:text-base">Manage your account and track your orders</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/50 border border-gray-100 overflow-hidden sticky top-6">
              {/* Profile Card */}
              <div className="bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] p-6 text-center">
                <div className="w-24 h-24 mx-auto bg-white/20 rounded-full flex items-center justify-center text-white text-5xl font-bold mb-4 ring-4 ring-white/20">
                  {currentUser?.name?.charAt(0).toUpperCase()}
                </div>
                <h3 className="font-bold text-white text-xl">{currentUser?.name}</h3>
                <p className="text-white/70 text-sm">{currentUser?.email}</p>
                <div className="mt-4 inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
                  <span className="text-sm">🏆</span>
                  <span className="text-sm font-medium">VIP Member</span>
                </div>
              </div>
              
              {/* Navigation */}
              <nav className="p-3">
                {menuItems.map((item, index) => (
                  item.id === 'logout' ? (
                    <button
                      key={item.id}
                      onClick={item.action}
                      className="w-full text-left px-4 py-4 rounded-2xl transition-all flex items-center gap-3 text-red-500 hover:bg-red-50 group"
                      style={{animationDelay: `${index * 0.1}s`}}
                    >
                      <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                    </button>
                  ) : (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full text-left px-4 py-4 rounded-2xl transition-all flex items-center gap-3 hover:scale-[1.02] ${activeTab === item.id ? 'bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white shadow-lg shadow-[#8B5A2B]/30' : 'text-gray-600 hover:bg-gray-50'}`}
                      style={{animationDelay: `${index * 0.1}s`}}
                    >
                      <span className="text-xl hover:scale-110 transition-transform">{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                    </button>
                  )
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Alerts */}
            {success && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 p-5 rounded-2xl animate-slideDown">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">✅</span>
                  <span className="text-green-700 font-medium">{success}</span>
                </div>
              </div>
            )}
            {error && (
              <div className="bg-gradient-to-r from-red-50 to-rose-50 border-l-4 border-red-500 p-5 rounded-2xl animate-slideDown">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">⚠️</span>
                  <span className="text-red-700 font-medium">{error}</span>
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/50 border border-gray-100 p-6 sm:p-8 animate-fadeIn">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-2xl flex items-center justify-center text-2xl text-white shadow-lg shadow-[#8B5A2B]/30">
                      👤
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">My Profile</h2>
                      <p className="text-gray-500 text-sm">Manage your personal information</p>
                    </div>
                  </div>
                  {!editingProfile && (
                    <button 
                      onClick={() => setEditingProfile(true)} 
                      className="px-5 py-2.5 bg-[#8B5A2B] text-white rounded-xl font-semibold hover:bg-[#6B4423] transition-all hover:shadow-lg hover:shadow-[#8B5A2B]/30 hover:-translate-y-0.5 flex items-center gap-2"
                    >
                      <span>✏️</span> Edit
                    </button>
                  )}
                </div>
                
                {editingProfile ? (
                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                        <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#8B5A2B] transition-colors">👤</span>
                          <input 
                            type="text" 
                            value={formData.name} 
                            onChange={(e) => setFormData({...formData, name: e.target.value})} 
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#8B5A2B] focus:bg-white focus:ring-4 focus:ring-[#8B5A2B]/10 transition-all" 
                          />
                        </div>
                      </div>
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">✉️</span>
                          <input 
                            type="email" 
                            value={formData.email} 
                            disabled 
                            className="w-full pl-12 pr-4 py-4 bg-gray-100 border-2 border-gray-200 rounded-2xl text-gray-500 cursor-not-allowed" 
                          />
                        </div>
                      </div>
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                        <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#8B5A2B] transition-colors">📱</span>
                          <input 
                            type="text" 
                            value={formData.phone} 
                            onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#8B5A2B] focus:bg-white focus:ring-4 focus:ring-[#8B5A2B]/10 transition-all" 
                          />
                        </div>
                      </div>
                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                        <div className="relative group">
                          <span className="absolute left-4 top-4 text-gray-400 group-focus-within:text-[#8B5A2B] transition-colors">🏠</span>
                          <input 
                            type="text" 
                            value={formData.address} 
                            onChange={(e) => setFormData({...formData, address: e.target.value})} 
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#8B5A2B] focus:bg-white focus:ring-4 focus:ring-[#8B5A2B]/10 transition-all" 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <button 
                        type="submit" 
                        className="px-6 py-3.5 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-2xl font-semibold hover:shadow-lg hover:shadow-[#8B5A2B]/30 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                      >
                        💾 Save Changes
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setEditingProfile(false)} 
                        className="px-6 py-3.5 border-2 border-gray-200 text-gray-600 rounded-2xl font-semibold hover:bg-gray-50 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { label: 'Full Name', value: currentUser?.name, icon: '👤' },
                      { label: 'Email Address', value: currentUser?.email, icon: '✉️' },
                      { label: 'Phone Number', value: currentUser?.phone || 'Not set', icon: '📱' },
                      { label: 'Address', value: currentUser?.address || 'Not set', icon: '🏠' },
                    ].map((item, i) => (
                      <div key={i} className="bg-gray-50 p-6 rounded-2xl hover:bg-gray-100 transition-colors">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-xl">{item.icon}</span>
                          <p className="text-sm text-gray-500">{item.label}</p>
                        </div>
                        <p className="font-semibold text-gray-800 text-lg">{item.value}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/50 border border-gray-100 p-6 sm:p-8 animate-fadeIn">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-2xl flex items-center justify-center text-2xl text-white shadow-lg shadow-[#8B5A2B]/30">
                      📦
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">My Orders</h2>
                      <p className="text-gray-500 text-sm">Track and manage your orders</p>
                    </div>
                  </div>
                  <Link 
                    to="/orders" 
                    className="px-5 py-2.5 bg-[#8B5A2B] text-white rounded-xl font-medium hover:bg-[#6B4423] transition-all hover:shadow-lg hover:shadow-[#8B5A2B]/30 hover:-translate-y-0.5 flex items-center gap-2"
                  >
                    View All →
                  </Link>
                </div>
                
                {ordersLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="w-12 h-12 border-4 border-[#8B5A2B] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => {
                      const statusConfig = getStatusConfig(order.status);
                      return (
                        <div 
                          key={order.id} 
                          className="border-2 border-gray-100 rounded-2xl p-5 hover:border-[#8B5A2B]/50 hover:shadow-lg transition-all group"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 ${statusConfig.bg} ${statusConfig.text} rounded-2xl flex items-center justify-center text-xl shadow-sm`}>
                                {statusConfig.icon}
                              </div>
                              <div>
                                <p className="font-bold text-gray-800 text-lg">#{order.order_number}</p>
                                <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusConfig.bg} ${statusConfig.text}`}>
                                {statusConfig.label}
                              </span>
                              <div className="text-right">
                                <p className="text-xs text-gray-500">{order.items?.length || 0} items</p>
                                <p className="font-bold text-[#8B5A2B] text-xl">${parseFloat(order.total).toFixed(2)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center text-5xl">📦</div>
                    <p className="text-gray-500 font-medium text-lg mb-4">No orders yet</p>
                    <Link 
                      to="/products" 
                      className="px-8 py-4 bg-[#8B5A2B] text-white rounded-2xl font-semibold hover:bg-[#6B4423] transition-all hover:shadow-lg hover:shadow-[#8B5A2B]/30 hover:-translate-y-0.5 inline-flex items-center gap-2"
                    >
                      🛍️ Start Shopping
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Password Tab */}
            {activeTab === 'password' && (
              <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/50 border border-gray-100 p-6 sm:p-8 animate-fadeIn">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-2xl flex items-center justify-center text-2xl text-white shadow-lg shadow-[#8B5A2B]/30">
                    🔐
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Change Password</h2>
                    <p className="text-gray-500 text-sm">Update your password for security</p>
                  </div>
                </div>
                
                <form onSubmit={handlePasswordChange} className="space-y-6 max-w-lg">
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#8B5A2B] transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </span>
                      <input 
                        type="password" 
                        value={passwordData.current_password} 
                        onChange={(e) => setPasswordData({...passwordData, current_password: e.target.value})} 
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#8B5A2B] focus:bg-white focus:ring-4 focus:ring-[#8B5A2B]/10 transition-all" 
                        required 
                      />
                    </div>
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#8B5A2B] transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                        </svg>
                      </span>
                      <input 
                        type="password" 
                        value={passwordData.password} 
                        onChange={(e) => setPasswordData({...passwordData, password: e.target.value})} 
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#8B5A2B] focus:bg-white focus:ring-4 focus:ring-[#8B5A2B]/10 transition-all" 
                        required 
                      />
                    </div>
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#8B5A2B] transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </span>
                      <input 
                        type="password" 
                        value={passwordData.password_confirmation} 
                        onChange={(e) => setPasswordData({...passwordData, password_confirmation: e.target.value})} 
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#8B5A2B] focus:bg-white focus:ring-4 focus:ring-[#8B5A2B]/10 transition-all" 
                        required 
                      />
                    </div>
                  </div>
                  <button 
                    type="submit" 
                    className="px-6 py-3.5 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-2xl font-semibold hover:shadow-lg hover:shadow-[#8B5A2B]/30 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                  >
                    🔐 Update Password
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;