import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Package, ShoppingCart } from 'lucide-react';
import { productService } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { formatCurrency, getDiscountedPrice } from '../utils/formatters';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { useWishlist } from '../hooks/useWishlist';
import Spinner from '../components/Spinner';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    productService
      .getById(id)
      .then((data) => {
        if (active) setProduct(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Product not found'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Spinner className="py-20" />;

  if (error || !product) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <p className="text-base font-semibold text-rose-700">
          {error || 'Product not found'}
        </p>
        <Link
          to="/products"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
      </div>
    );
  }

  const hasDiscount = Number(product.discount_percentage) > 0;
  const finalPrice = getDiscountedPrice(
    product.price,
    product.discount_percentage
  );
  const outOfStock = product.stock_quantity <= 0;
  const wishlisted = isWishlisted(product.id);

  const handleAdd = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setAdding(true);
    setFeedback('');
    setError('');
    try {
      await addToCart(product.id, quantity);
      setFeedback('Added to your cart!');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add item to cart'));
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-violet-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </Link>

      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-2 lg:p-10">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-300">
              <Package className="h-20 w-20" />
            </div>
          )}
          {hasDiscount && (
            <span className="absolute left-4 top-4 rounded-full bg-violet-600 px-3 py-1 text-xs font-bold text-white">
              Save {Number(product.discount_percentage)}%
            </span>
          )}
        </div>

        <div className="flex flex-col">
          {product.category_name && (
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
              {product.category_name}
            </span>
          )}
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">
              {formatCurrency(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-slate-400 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <p className="mt-2 text-sm font-semibold">
            {outOfStock ? (
              <span className="text-rose-600">Currently out of stock</span>
            ) : (
              <span className="text-emerald-600">
                In stock ({product.stock_quantity} available)
              </span>
            )}
          </p>

          <p className="mt-6 text-sm leading-relaxed text-slate-600">
            {product.description || 'No description provided for this product.'}
          </p>

          {feedback && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
              {feedback}
            </div>
          )}
          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
            <div className="flex items-center rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                -
              </button>
              <span className="w-10 text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock_quantity || 1, q + 1))
                }
                className="px-3.5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock || adding}
              onClick={handleAdd}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              <ShoppingCart className="h-4 w-4" />
              {adding ? 'Adding...' : 'Add to Cart'}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`rounded-xl border p-3 transition ${
                wishlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart className={`h-5 w-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
