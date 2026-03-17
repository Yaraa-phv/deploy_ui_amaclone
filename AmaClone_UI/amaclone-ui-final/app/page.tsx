'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { HeroBanner } from '@/components/hero-banner';
import { CategoryCard } from '@/components/category-card';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { productsApi, categoriesApi, type Product, type Category } from '@/lib/api';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    productsApi.getAll().then((data) => setProducts(data.slice(0, 8))).catch(console.error);
    categoriesApi.getAll().then(setCategories).catch(console.error);
  }, []);

  return (
    <div>
      <HeroBanner />

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-3xl font-bold text-slate-900">Shop by Category</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-3xl font-bold text-slate-900">Featured Products</h2>
            <Button asChild variant="outline">
              <Link href="/products">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-orange-500 to-red-500 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h2 className="mb-4 text-4xl font-bold">Don't Miss Out on Exclusive Deals</h2>
          <p className="mb-8 text-lg">Sign up now and get 20% off your first purchase!</p>
          <div className="mx-auto flex max-w-md gap-2">
            <input type="email" placeholder="Enter your email"
              className="flex-1 rounded-lg px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-white" />
            <Button className="bg-white text-orange-500 hover:bg-slate-100">Subscribe</Button>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              { title: 'Free Shipping', desc: 'On all orders over $50. Fast and reliable delivery.', icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4' },
              { title: 'Secure Payment', desc: '100% secure payment processing. Your data is safe.', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
              { title: 'Easy Returns', desc: '30-day return policy. Shop with confidence.', icon: 'M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6' },
            ].map(({ title, desc, icon }) => (
              <div key={title} className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
                    <svg className="h-8 w-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
                    </svg>
                  </div>
                </div>
                <h3 className="mb-2 text-xl font-bold text-slate-900">{title}</h3>
                <p className="text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
