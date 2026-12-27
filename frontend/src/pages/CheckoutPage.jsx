import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, ShieldCheck } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { orderService } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatters';

export default function CheckoutPage() {
  const { cart, refreshCart } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('simulated_card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (cart.items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-lg font-bold text-slate-900">Your cart is empty</h2>
        <p className="mt-1 text-sm text-slate-500">
          Add products to your cart before checking out.
        </p>
        <Link
          to="/products"
          className="mt-5 inline-block rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse products
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (shippingAddress.trim().length < 5) {
      setError('Please enter a valid shipping address (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const order = await orderService.create({
        shippingAddress: shippingAddress.trim(),
        paymentMethod,
      });
      await refreshCart();
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to place order'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-500">
          Complete your order using our simulated payment workflow
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
        >
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Shipping Address
            </label>
            <textarea
              rows={3}
              required
              minLength={5}
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="123 Cloud Street, Apt 4B, Seattle, WA 98101"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Simulated Payment Method
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { id: 'simulated_card', label: 'Simulated Card' },
                { id: 'simulated_upi', label: 'Simulated UPI' },
                { id: 'simulated_cod', label: 'Cash on Delivery' },
              ].map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition ${
                    paymentMethod === method.id
                      ? 'border-violet-600 bg-violet-50 text-violet-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  {method.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Note: Payments are simulated for CloudDeploy testing. No real card
              data is collected.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-violet-700 disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            {submitting
              ? 'Placing Order...'
              : `Place Order • ${formatCurrency(cart.totalAmount)}`}
          </button>
        </form>

        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">Items ({cart.items.length})</h2>
          <div className="mt-4 space-y-3 border-b border-slate-100 pb-4">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="truncate pr-2 text-slate-600">
                  {item.quantity}× {item.name}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(cart.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
