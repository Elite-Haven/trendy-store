import { useState, useEffect } from 'react';
import { settingsService } from '../../services/api';
import { Link } from 'react-router-dom';

function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await settingsService.getNotifications();
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await settingsService.markRead(id);
      fetchNotifications();
    } catch (_error) {
      alert('Error marking notification as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      for (const n of unreadNotifications) {
        await settingsService.markRead(n.id);
      }
      fetchNotifications();
    } catch (_error) {
      alert('Error marking all as read');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this notification?')) {
      try {
        await settingsService.deleteNotification(id);
        fetchNotifications();
      } catch (_error) {
        alert('Error deleting notification');
      }
    }
  };

  const handleDeleteAll = async () => {
    if (confirm('Are you sure you want to delete all notifications?')) {
      try {
        for (const n of filteredNotifications) {
          await settingsService.deleteNotification(n.id);
        }
        fetchNotifications();
      } catch (_error) {
        alert('Error deleting notifications');
      }
    }
  };

  const getTypeConfig = (type) => {
    const configs = {
      order: {
        icon: '📦',
        color: 'blue',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        iconBg: 'bg-blue-100',
        label: 'Order'
      },
      payment: {
        icon: '💳',
        color: 'green',
        bg: 'bg-green-50',
        border: 'border-green-200',
        iconBg: 'bg-green-100',
        label: 'Payment'
      },
      stock: {
        icon: '⚠️',
        color: 'red',
        bg: 'bg-red-50',
        border: 'border-red-200',
        iconBg: 'bg-red-100',
        label: 'Stock'
      },
      user: {
        icon: '👤',
        color: 'purple',
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        iconBg: 'bg-purple-100',
        label: 'User'
      },
      review: {
        icon: '⭐',
        color: 'amber',
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        iconBg: 'bg-amber-100',
        label: 'Review'
      },
      general: {
        icon: '🔔',
        color: 'gray',
        bg: 'bg-gray-50',
        border: 'border-gray-200',
        iconBg: 'bg-gray-100',
        label: 'General'
      }
    };
    return configs[type] || configs.general;
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : filter === 'unread' 
      ? notifications.filter(n => !n.is_read)
      : notifications.filter(n => n.type === filter);

  const unreadNotifications = notifications.filter(n => !n.is_read);
  const unreadCount = unreadNotifications.length;

  const typeCounts = notifications.reduce((acc, n) => {
    acc[n.type] = (acc[n.type] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#8B5A2B] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Notifications</h1>
          <p className="text-gray-500 mt-1">Stay updated with real-time events</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="px-5 py-2.5 bg-[#8B5A2B] text-white rounded-lg hover:bg-[#6B4423] transition-colors font-medium"
          >
            Mark All as Read
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <button
          onClick={() => setFilter('all')}
          className={`p-4 rounded-2xl border-2 transition-all ${
            filter === 'all' 
              ? 'border-[#8B5A2B] bg-[#8B5A2B]/5 shadow-lg' 
              : 'border-gray-100 hover:border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">📋</span>
            <span className="text-2xl font-bold text-gray-800">{notifications.length}</span>
          </div>
          <p className="text-sm text-gray-500">All Notifications</p>
        </button>

        <button
          onClick={() => setFilter('unread')}
          className={`p-4 rounded-2xl border-2 transition-all ${
            filter === 'unread' 
              ? 'border-red-500 bg-red-50 shadow-lg' 
              : 'border-gray-100 hover:border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">🔴</span>
            <span className="text-2xl font-bold text-red-500">{unreadCount}</span>
          </div>
          <p className="text-sm text-gray-500">Unread</p>
        </button>

        <button
          onClick={() => setFilter('order')}
          className={`p-4 rounded-2xl border-2 transition-all ${
            filter === 'order' 
              ? 'border-blue-500 bg-blue-50 shadow-lg' 
              : 'border-gray-100 hover:border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">📦</span>
            <span className="text-2xl font-bold text-blue-500">{typeCounts.order || 0}</span>
          </div>
          <p className="text-sm text-gray-500">Orders</p>
        </button>

        <button
          onClick={() => setFilter('stock')}
          className={`p-4 rounded-2xl border-2 transition-all ${
            filter === 'stock' 
              ? 'border-red-500 bg-red-50 shadow-lg' 
              : 'border-gray-100 hover:border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">⚠️</span>
            <span className="text-2xl font-bold text-red-500">{typeCounts.stock || 0}</span>
          </div>
          <p className="text-sm text-gray-500">Stock Alerts</p>
        </button>

        <button
          onClick={() => setFilter('user')}
          className={`p-4 rounded-2xl border-2 transition-all ${
            filter === 'user' 
              ? 'border-purple-500 bg-purple-50 shadow-lg' 
              : 'border-gray-100 hover:border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">👤</span>
            <span className="text-2xl font-bold text-purple-500">{typeCounts.user || 0}</span>
          </div>
          <p className="text-sm text-gray-500">Users</p>
        </button>
      </div>

      {filteredNotifications.length > 0 && (
        <div className="flex justify-end mb-4">
          <button
            onClick={handleDeleteAll}
            className="text-red-500 hover:text-red-700 text-sm font-medium"
          >
            Delete All
          </button>
        </div>
      )}

      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <span className="text-4xl">🔔</span>
            </div>
            <p className="text-gray-500 font-medium">No notifications</p>
            <p className="text-gray-400 text-sm mt-1">You're all caught up!</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const config = getTypeConfig(notification.type);
            return (
              <div
                key={notification.id}
                className={`bg-white rounded-2xl border-2 p-6 transition-all hover:shadow-md ${
                  !notification.is_read 
                    ? `${config.border} ${config.bg}` 
                    : 'border-gray-100'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl ${config.iconBg} flex items-center justify-center flex-shrink-0 text-xl`}>
                    {config.icon}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      {!notification.is_read && (
                        <span className="w-2 h-2 rounded-full bg-[#8B5A2B]"></span>
                      )}
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.color === 'gray' ? 'text-gray-700' : `text-${config.color}-700`}`}>
                        {config.label}
                      </span>
                      <span className="text-gray-400 text-sm">{formatTimeAgo(notification.created_at)}</span>
                    </div>
                    
                    <h3 className={`font-semibold text-lg mb-1 ${!notification.is_read ? 'text-gray-800' : 'text-gray-700'}`}>
                      {notification.title}
                    </h3>
                    
                    <p className="text-gray-600 text-sm mb-3">{notification.message}</p>
                    
                    {notification.data && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {notification.data.order_id && (
                          <Link 
                            to={`/admin/orders`}
                            className="text-xs text-[#8B5A2B] hover:underline"
                          >
                            View Order →
                          </Link>
                        )}
                        {notification.data.product_id && (
                          <Link 
                            to={`/admin/products`}
                            className="text-xs text-[#8B5A2B] hover:underline"
                          >
                            View Product →
                          </Link>
                        )}
                        {notification.data.user_id && (
                          <Link 
                            to={`/admin/users`}
                            className="text-xs text-[#8B5A2B] hover:underline"
                          >
                            View User →
                          </Link>
                        )}
                      </div>
                    )}
                    
                    <div className="flex gap-4">
                      {!notification.is_read && (
                        <button
                          onClick={() => handleMarkRead(notification.id)}
                          className="text-[#8B5A2B] hover:text-[#6B4423] text-sm font-medium flex items-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Mark as read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(notification.id)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default AdminNotifications;