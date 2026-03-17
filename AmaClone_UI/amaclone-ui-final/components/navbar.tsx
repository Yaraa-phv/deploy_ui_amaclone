'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  ShoppingCart, Heart, Search, Menu, User, MapPin, X, Store, LogOut, Package,
} from 'lucide-react';
import { useCartStore } from '@/lib/store/cart-store';
import { useWishlistStore } from '@/lib/store/wishlist-store';
import { useAuthStore } from '@/lib/store/auth-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const cartStore = useCartStore();
  const wishlistStore = useWishlistStore();
  const { user, isLoggedIn, isSeller, logout } = useAuthStore();

  useEffect(() => {
    setMounted(true);
    useAuthStore.persist.rehydrate();
    if (useAuthStore.getState().isLoggedIn) {
      cartStore.fetchCart();
      wishlistStore.fetchWishlist();
    }
  }, []);

  const cartItems = mounted ? cartStore.getTotalItems() : 0;
  const wishlistItems = mounted ? wishlistStore.items.length : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    cartStore.items.length = 0;
    wishlistStore.clearWishlist();
    toast.success('Logged out successfully');
    router.push('/');
    setMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-slate-900 text-white shadow-md">
        <div className="border-b border-slate-700">
          <div className="mx-auto max-w-7xl px-4 py-2">
            <div className="flex items-center justify-between gap-4">
              <Link href="/" className="flex items-center gap-2 text-2xl font-bold">
                <ShoppingCart className="h-8 w-8" />
                <span className="hidden sm:inline">AmaClone</span>
              </Link>

              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4" />
                <div className="hidden md:block">
                  <div className="text-xs text-slate-400">Deliver to</div>
                  <div className="font-semibold">New York 10001</div>
                </div>
              </div>

              <form onSubmit={handleSearch} className="hidden flex-1 md:flex max-w-2xl">
                <div className="flex w-full">
                  <Input
                    type="text"
                    placeholder="Search for products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="rounded-r-none border-slate-600 bg-white text-slate-900"
                  />
                  <Button type="submit" className="rounded-l-none bg-orange-500 hover:bg-orange-600">
                    <Search className="h-5 w-5" />
                  </Button>
                </div>
              </form>

              <div className="flex items-center gap-4">
                {/* Account */}
                {mounted && isLoggedIn && user ? (
                  <div className="hidden items-center gap-3 md:flex">
                    {isSeller && (
                      <Link href="/seller/dashboard" className="flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-1.5 text-sm font-semibold hover:bg-orange-600">
                        <Store className="h-4 w-4" />
                        Seller Hub
                      </Link>
                    )}
                    <Link href="/dashboard" className="flex items-center gap-1 hover:text-orange-400">
                      <User className="h-5 w-5" />
                      <div className="text-left">
                        <div className="text-xs">Hello, {user.name.split(' ')[0]}</div>
                        <div className="text-sm font-semibold">Account</div>
                      </div>
                    </Link>
                    <button onClick={handleLogout} className="hover:text-orange-400" title="Logout">
                      <LogOut className="h-5 w-5" />
                    </button>
                  </div>
                ) : (
                  <div className="hidden items-center gap-2 md:flex">
                    <Link href="/login" className="hover:text-orange-400 text-sm font-semibold">Sign in</Link>
                    <span className="text-slate-500">|</span>
                    <Link href="/register" className="hover:text-orange-400 text-sm">Register</Link>
                  </div>
                )}

                <Link href="/wishlist" className="relative hover:text-orange-400">
                  <Heart className="h-6 w-6" />
                  {wishlistItems > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-xs font-bold">
                      {wishlistItems}
                    </span>
                  )}
                </Link>

                <Link href="/cart" className="relative hover:text-orange-400">
                  <ShoppingCart className="h-6 w-6" />
                  {cartItems > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-xs font-bold">
                      {cartItems}
                    </span>
                  )}
                </Link>

                <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                  {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
              </div>
            </div>

            <form onSubmit={handleSearch} className="mt-2 md:hidden">
              <div className="flex w-full">
                <Input type="text" placeholder="Search for products..." value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="rounded-r-none border-slate-600 bg-white text-slate-900" />
                <Button type="submit" className="rounded-l-none bg-orange-500 hover:bg-orange-600">
                  <Search className="h-5 w-5" />
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="hidden bg-slate-800 md:block">
          <div className="mx-auto max-w-7xl px-4 py-2">
            <div className="flex items-center gap-6 text-sm">
              <Link href="/products" className="hover:text-orange-400">All Products</Link>
              <Link href="/products?category=electronics" className="hover:text-orange-400">Electronics</Link>
              <Link href="/products?category=furniture" className="hover:text-orange-400">Furniture</Link>
              <Link href="/products?category=fashion" className="hover:text-orange-400">Fashion</Link>
              <Link href="/products?category=sports" className="hover:text-orange-400">Sports</Link>
              <Link href="/products?category=food" className="hover:text-orange-400">Food & Beverages</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-[120px] z-40 bg-black/50 md:hidden">
          <div className="bg-white p-4">
            <div className="flex flex-col gap-2">
              {mounted && isLoggedIn && user ? (
                <>
                  <div className="rounded-lg bg-orange-50 p-3">
                    <div className="font-semibold text-slate-900">Hello, {user.name}</div>
                    <div className="text-xs text-slate-500">{user.role === 'ROLE_SELLER' ? 'Seller Account' : 'Customer Account'}</div>
                  </div>
                  <Link href="/dashboard" className="flex items-center gap-2 rounded-lg p-3 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                    <User className="h-5 w-5" /><span className="text-slate-900">My Account</span>
                  </Link>
                  {isSeller && (
                    <Link href="/seller/dashboard" className="flex items-center gap-2 rounded-lg p-3 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                      <Store className="h-5 w-5 text-orange-500" /><span className="text-slate-900">Seller Dashboard</span>
                    </Link>
                  )}
                  <Link href="/orders" className="flex items-center gap-2 rounded-lg p-3 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                    <Package className="h-5 w-5" /><span className="text-slate-900">My Orders</span>
                  </Link>
                  <button onClick={handleLogout} className="flex items-center gap-2 rounded-lg p-3 text-red-500 hover:bg-slate-100">
                    <LogOut className="h-5 w-5" /><span>Sign out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="rounded-lg bg-orange-500 p-3 text-center font-semibold text-white" onClick={() => setMobileMenuOpen(false)}>Sign in</Link>
                  <Link href="/register" className="rounded-lg border p-3 text-center font-semibold text-slate-900" onClick={() => setMobileMenuOpen(false)}>Create account</Link>
                </>
              )}
              <div className="my-2 border-t" />
              {['All Products', 'Electronics', 'Furniture', 'Fashion', 'Sports', 'Food & Beverages'].map((cat) => {
                const id = cat === 'All Products' ? '' : cat.toLowerCase().replace(' & beverages', '');
                return (
                  <Link key={cat} href={cat === 'All Products' ? '/products' : `/products?category=${id}`}
                    className="rounded-lg p-3 text-slate-900 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                    {cat}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
