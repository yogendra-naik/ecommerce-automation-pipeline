import { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';

const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await adminService.getOrders();
      setOrders(data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load orders'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, orderStatus) => {
    setError('');
    try {
      const updated = await adminService.updateOrderStatus(orderId, orderStatus);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, order_status: updated.order_status } : o
        )
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update order status'));
    }
  };

  if (loading) return <Spinner className="py-20" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Order Management</h1>
        <p className="text-sm text-slate-500">
          View all customer orders and update fulfillment status
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-bold text-slate-900">#{order.id}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{order.customer_name}</p>
                  <p className="text-xs text-slate-400">{order.customer_email}</p>
                </td>
                <td className="px-4 py-3 font-semibold">
                  {formatCurrency(order.total_amount)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={order.payment_status} />
                </td>
                <td className="px-4 py-3">
                  <select
                    value={order.order_status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold capitalize outline-none focus:border-violet-500"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {formatDate(order.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
