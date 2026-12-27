import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Box, DollarSign, ShoppingBag, Users } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminService
      .getDashboard()
      .then((data) => {
        if (active) setMetrics(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load dashboard'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Spinner className="py-20" />;

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const kpis = [
    {
      label: 'Total Revenue',
      value: formatCurrency(metrics?.totalRevenue),
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Orders',
      value: metrics?.totalOrders ?? 0,
      icon: ShoppingBag,
      color: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Total Customers',
      value: metrics?.totalCustomers ?? 0,
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Active Products',
      value: metrics?.totalActiveProducts ?? 0,
      icon: Box,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  const chartData = (metrics?.topSellingProducts || []).map((p) => ({
    name: p.name.length > 16 ? `${p.name.slice(0, 16)}…` : p.name,
    revenue: Number(p.total_revenue),
    sold: p.total_sold,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500">
          Real-time store metrics from CloudCart PostgreSQL
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {label}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
                {value}
              </p>
            </div>
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Selling Products Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Top-Selling Products (Revenue)
          </h2>
          {chartData.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              No sales data yet.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Recent Orders
          </h2>
          {(metrics?.recentOrders || []).length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              No recent orders.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {metrics.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      Order #{order.id} • {order.customer_name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={order.order_status} />
                    <span className="font-bold text-slate-900">
                      {formatCurrency(order.total_amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
