import { useState, useEffect, useCallback } from 'react';
import { adminService } from '../../services/api';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = useCallback(async () => {
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await adminService.getOrders(params);
      setOrders(response.data.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId, status) => {
    try {
      await adminService.updateOrderStatus(orderId, status);
      fetchOrders();
    } catch (_error) {
      alert('Error updating order status');
    }
  };

  const handlePaymentStatusChange = async (orderId, paymentStatus) => {
    try {
      await adminService.updatePaymentStatus(orderId, paymentStatus);
      fetchOrders();
    } catch (_error) {
      alert('Error updating payment status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentColor = (status) => {
    const colors = {
      paid: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-purple-100 text-purple-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-8">Orders</h1>

      <div className="mb-4 flex gap-2 flex-wrap">
        <button
          onClick={() => setStatusFilter('')}
          className={`px-4 py-2 rounded ${!statusFilter ? 'bg-[#8B5A2B] text-white' : 'bg-white border'}`}
        >
          All
        </button>
        {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded ${statusFilter === status ? 'bg-[#8B5A2B] text-white' : 'bg-white border'}`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">Order #</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Customer</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Total</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Order Status</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Payment Status</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{order.order_number}</td>
                <td className="px-4 py-3">{order.user?.name || 'Guest'}</td>
                <td className="px-4 py-3 font-semibold">${order.total}</td>
                <td className="px-4 py-3">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className={`text-sm px-2 py-1 rounded border cursor-pointer ${getStatusColor(order.status)}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={order.payment_status || 'pending'}
                    onChange={(e) => handlePaymentStatusChange(order.id, e.target.value)}
                    className={`text-sm px-2 py-1 rounded border cursor-pointer ${getPaymentColor(order.payment_status)}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <details className="group">
                    <summary className="cursor-pointer text-[#8B5A2B] hover:underline text-sm font-medium">
                      View Details
                    </summary>
                    <div className="mt-2 p-3 bg-gray-50 rounded text-sm">
                      <p><strong>Phone:</strong> {order.phone || 'N/A'}</p>
                      <p className="mt-1"><strong>Shipping:</strong> {order.shipping_address}</p>
                      <p className="mt-2"><strong>Items:</strong></p>
                      <ul className="list-disc list-inside mt-1">
                        {order.items?.map((item) => (
                          <li key={item.id}>
                            {item.product?.name} x {item.quantity} - ${item.subtotal}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No orders found
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;