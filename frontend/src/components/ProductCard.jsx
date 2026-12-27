import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Package } from 'lucide-react';
import { formatCurrency, getDiscountedPrice } from '../utils/formatters';
import { useWishlist } from '../hooks/useWishlist';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';

export default function ProductCard({ product }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const hasDiscount = Number(product.discount_percentage) > 0;
  const finalPrice = getDiscountedPrice(
    product.price,
    product.discount_percentage
  );
  const outOfStock = product.stock_quantity <= 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addToCart(product.id, 1);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/products/${product.id}`}
        className="relative aspect-[4/3] overflow-hidden bg-slate-100"
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <Package className="h-12 w-12" />
          </div>
        )}

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-violet-600 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
            -{Number(product.discount_percentage)}%
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-xs backdrop-blur-xs transition ${
            wishlisted
              ? 'text-rose-500'
              : 'text-slate-400 hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {product.category_name && (
          <span className="text-xs font-semibold uppercase tracking-wider text-violet-600">
            {product.category_name}
          </span>
        )}
        <Link
          to={`/products/${product.id}`}
          className="mt-1 line-clamp-1 text-base font-semibold text-slate-900 hover:text-violet-600"
        >
          {product.name}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
          {product.description || 'Quality product from CloudCart.'}
        </p>

        <div className="mt-auto flex items-center justify-between pt-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-slate-900">
                {formatCurrency(finalPrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-400 line-through">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>
            <span
              className={`text-xs font-medium ${
                outOfStock ? 'text-rose-500' : 'text-emerald-600'
              }`}
            >
              {outOfStock ? 'Out of stock' : `${product.stock_quantity} in stock`}
            </span>
          </div>

          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={handleAddToCart}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {adding ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
