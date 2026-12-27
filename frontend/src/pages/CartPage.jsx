import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Package, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatters';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

export default function CartPage() {
  const { cart, loading, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const handleQty = async (itemId, nextQty) => {
    if (nextQty < 1) return;
    setError('');
    setBusyId(itemId);
    try {
      await updateQuantity(itemId, nextQty);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update quantity'));
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (itemId) => {
    setError('');
    setBusyId(itemId);
    try {
      await removeItem(itemId);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not remove item'));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner className="py-20" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
          <p className="text-sm text-slate-500">
            Totals are calculated and verified on the server
          </p>
        </div>
        {cart.items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-sm font-semibold text-rose-600 hover:underline"
          >
            Clear cart
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {cart.items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Looks like you haven't added any items to your cart yet."
          action={
            <Link
              to="/products"
              className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Start shopping
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <Package className="h-8 w-8" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <Link
                    to={`/products/${item.productId}`}
                    className="font-semibold text-slate-900 hover:text-violet-600"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {formatCurrency(item.unitPrice)} each
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-xl border border-slate-200">
                    <button
                      type="button"
                      disabled={busyId === item.id || item.quantity <= 1}
                      onClick={() => handleQty(item.id, item.quantity - 1)}
                      className="px-3 py-1.5 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={
                        busyId === item.id || item.quantity >= item.stockQuantity
                      }
                      onClick={() => handleQty(item.id, item.quantity + 1)}
                      className="px-3 py-1.5 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <span className="w-24 text-right font-bold text-slate-900">
                    {formatCurrency(item.lineTotal)}
                  </span>

                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleRemove(item.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <div className="mt-4 space-y-2 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(cart.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-medium text-emerald-600">Free</span>
              </div>
            </div>
            <div className="mt-4 flex justify-between text-base font-bold text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(cart.totalAmount)}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-violet-700"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
