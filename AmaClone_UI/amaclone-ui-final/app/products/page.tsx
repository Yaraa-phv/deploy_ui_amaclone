'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, X } from 'lucide-react';
import { productsApi, categoriesApi, type Product, type Category } from '@/lib/api';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const searchParam = searchParams.get('search');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(categoryParam ? [categoryParam] : []);
  const [minRating, setMinRating] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    categoriesApi.getAll().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (searchParam) params.search = searchParam;
    productsApi.getAll(Object.keys(params).length ? params : undefined)
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchParam]);

  useEffect(() => {
    if (categoryParam) setSelectedCategories([categoryParam]);
  }, [categoryParam]);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];
    if (selectedCategories.length > 0)
      filtered = filtered.filter((p) => selectedCategories.includes(p.categoryId || ''));
    filtered = filtered.filter((p) => (p.price || 0) >= priceRange[0] && (p.price || 0) <= priceRange[1]);
    filtered = filtered.filter((p) => (p.rating || 0) >= minRating);
    switch (sortBy) {
      case 'price-low': filtered.sort((a, b) => (a.price || 0) - (b.price || 0)); break;
      case 'price-high': filtered.sort((a, b) => (b.price || 0) - (a.price || 0)); break;
      case 'rating': filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case 'name': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
    }
    return filtered;
  }, [products, sortBy, priceRange, selectedCategories, minRating]);

  const toggleCategory = (id: string) =>
    setSelectedCategories((prev) => prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]);

  const clearFilters = () => { setSelectedCategories([]); setPriceRange([0, 2000]); setMinRating(0); };

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Filters</h3>
        <Button variant="ghost" size="sm" onClick={clearFilters} className="text-orange-500">Clear All</Button>
      </div>
      <div>
        <h4 className="mb-3 font-semibold text-slate-900">Categories</h4>
        <div className="space-y-2">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center gap-2">
              <Checkbox id={cat.id} checked={selectedCategories.includes(cat.id)} onCheckedChange={() => toggleCategory(cat.id)} />
              <label htmlFor={cat.id} className="cursor-pointer text-sm text-slate-700">{cat.name}</label>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-3 font-semibold text-slate-900">Price Range</h4>
        <Slider value={priceRange} onValueChange={setPriceRange} max={2000} step={10} className="mb-2" />
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>${priceRange[0]}</span><span>${priceRange[1]}</span>
        </div>
      </div>
      <div>
        <h4 className="mb-3 font-semibold text-slate-900">Minimum Rating</h4>
        <div className="space-y-2">
          {[4, 3, 2, 1, 0].map((rating) => (
            <div key={rating} className="flex items-center gap-2">
              <Checkbox id={`rating-${rating}`} checked={minRating === rating} onCheckedChange={() => setMinRating(rating)} />
              <label htmlFor={`rating-${rating}`} className="cursor-pointer text-sm text-slate-700">
                {rating > 0 ? `${rating}+ Stars` : 'All Ratings'}
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-slate-900">
          {searchParam ? `Search Results for "${searchParam}"` : categoryParam ? categories.find((c) => c.id === categoryParam)?.name || 'Products' : 'All Products'}
        </h1>
        <p className="text-slate-600">{filteredAndSortedProducts.length} products found</p>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="sm:hidden">
          <Filter className="mr-2 h-4 w-4" />{showFilters ? 'Hide Filters' : 'Show Filters'}
        </Button>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-[200px]"><SelectValue placeholder="Sort by" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="featured">Featured</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="name">Name: A to Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-8">
        <aside className={`${showFilters ? 'block' : 'hidden'} w-full rounded-lg bg-white p-6 shadow-sm sm:block sm:w-64`}>
          <FilterSidebar />
        </aside>
        <main className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-lg bg-slate-200" />
              ))}
            </div>
          ) : filteredAndSortedProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAndSortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg bg-white p-12 text-center shadow-sm">
              <X className="mx-auto mb-4 h-12 w-12 text-slate-400" />
              <h3 className="mb-2 text-xl font-semibold text-slate-900">No products found</h3>
              <p className="mb-4 text-slate-600">Try adjusting your filters</p>
              <Button onClick={clearFilters} variant="outline">Clear Filters</Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
