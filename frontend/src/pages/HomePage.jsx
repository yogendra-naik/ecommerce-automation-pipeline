import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      productService.list({ limit: 8, sortBy: 'created_at', sortOrder: 'desc' }),
      categoryService.list(),
    ])
      .then(([prodData, catData]) => {
        if (!active) return;
        setProducts(prodData.items || []);
        setCategories(catData || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-violet-600 to-indigo-700 px-6 py-14 text-white shadow-lg sm:px-12 sm:py-20">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5" />
            CloudDeploy Commerce
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Modern gear for builders &amp; everyday life.
          </h1>
          <p className="mt-4 text-base text-violet-100 sm:text-lg">
            Discover curated electronics, workspace essentials, and apparel with
            real-time inventory and instant checkout.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
            >
              Shop all products
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              Track orders
            </Link>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Truck,
            title: 'Fast Fulfillment',
            desc: 'Atomic inventory reservation on every order.',
          },
          {
            icon: ShieldCheck,
            title: 'Secure Checkout',
            desc: 'JWT-authenticated sessions & server-verified pricing.',
          },
          {
            icon: Sparkles,
            title: 'Curated Catalog',
            desc: 'Hand-picked products across categories.',
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-xs"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">{title}</h3>
              <p className="mt-0.5 text-sm text-slate-500">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Browse by Category
            </h2>
            <Link
              to="/products"
              className="text-sm font-semibold text-violet-600 hover:text-violet-700"
            >
              View all
            </Link>
          </div>
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?categoryId=${cat.id}`}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Latest Arrivals
            </h2>
            <p className="text-sm text-slate-500">
              Freshly stocked items ready to ship
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-violet-600 hover:text-violet-700"
          >
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <Spinner className="py-16" />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
