import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { orderService } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';

const TRACKING_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    orderService
      .getById(id)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Order not found'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    setError('');
    try {
      const updated = await orderService.cancel(order.id);
      setOrder(updated);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not cancel order'));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Spinner className="py-20" />;

  if (!order) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <p className="font-semibold text-rose-700">{error || 'Order not found'}</p>
        <Link to="/orders" className="mt-3 inline-block text-sm font-semibold text-violet-600">
          Back to orders
        </Link>
      </div>
    );
  }

  const canCancel = ['pending', 'confirmed'].includes(order.order_status);
  const currentStepIdx = TRACKING_STEPS.indexOf(order.order_status);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-violet-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Order #{order.id}
            </h1>
            <p className="text-sm text-slate-500">
              Placed on {formatDate(order.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.order_status} />
            <StatusBadge status={order.payment_status} />
            {canCancel && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancel}
                className="ml-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>

        {/* Order Tracking Stepper */}
        <div className="py-6">
          {order.order_status === 'cancelled' ? (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
              <XCircle className="h-5 w-5" />
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {TRACKING_STEPS.map((step, idx) => {
                const completed = idx <= currentStepIdx;
                return (
                  <div key={step} className="flex flex-col items-center text-center">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                        completed
                          ? 'bg-violet-600 text-white'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {completed ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                    </div>
                    <span
                      className={`mt-1.5 text-xs font-medium capitalize ${
                        completed ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Shipping Address
            </h3>
            <p className="mt-1 text-sm text-slate-700">{order.shipping_address}</p>
          </div>
          {order.payments?.[0] && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Payment Reference
              </h3>
              <p className="mt-1 text-sm text-slate-700">
                {order.payments[0].payment_reference} ({order.payments[0].payment_method})
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Order Items */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Order Items</h2>
        <div className="divide-y divide-slate-100">
          {(order.items || []).map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">{item.product_name}</p>
                <p className="text-xs text-slate-500">
                  {item.quantity} × {formatCurrency(item.unit_price)}
                </p>
              </div>
              <span className="font-bold text-slate-900">
                {formatCurrency(item.subtotal)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-base font-bold text-slate-900">
          <span>Total</span>
          <span>{formatCurrency(order.total_amount)}</span>
        </div>
      </div>
    </div>
  );
}
