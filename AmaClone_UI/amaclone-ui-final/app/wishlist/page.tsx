'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { RatingStars } from '@/components/rating-stars';
import { useWishlistStore } from '@/lib/store/wishlist-store';
import { useCartStore } from '@/lib/store/cart-store';
import { useAuthStore } from '@/lib/store/auth-store';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function WishlistPage() {
  const router = useRouter();
  const { items, removeItem, clearWishlist, fetchWishlist } = useWishlistStore();
  const { addItem: addToCart } = useCartStore();
  const { isLoggedIn } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isLoggedIn) fetchWishlist();
  }, [isLoggedIn]);

  const handleMoveToCart = async (item: any) => {
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }

    await addToCart({
      productId: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      inStock: item.inStock ?? true,
      quantity: 1,
    });

    await removeItem(item.productId);
    toast.success('Moved to cart!');
  };

  const handleRemove = async (productId: string) => {
    await removeItem(productId);
    toast.success('Removed from wishlist');
  };

  const handleClear = () => { clearWishlist(); toast.success('Wishlist cleared'); };

  if (!mounted) return null;

  if (!isLoggedIn) return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <div className="rounded-lg bg-white p-12 text-center shadow-sm">
        <Heart className="mx-auto mb-4 h-16 w-16 text-slate-400" />
        <h2 className="mb-2 text-2xl font-bold text-slate-900">Sign in to view your wishlist</h2>
        <p className="mb-6 text-slate-600">Save your favorite items by creating an account.</p>
        <Button asChild className="bg-orange-500 hover:bg-orange-600"><Link href="/login">Sign In</Link></Button>
      </div>
    </div>
  );

  if (items.length === 0) return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <div className="rounded-lg bg-white p-12 text-center shadow-sm">
        <Heart className="mx-auto mb-4 h-16 w-16 text-slate-400" />
        <h2 className="mb-2 text-2xl font-bold text-slate-900">Your wishlist is empty</h2>
        <p className="mb-6 text-slate-600">Save items you love for later.</p>
        <Button asChild className="bg-orange-500 hover:bg-orange-600">
          <Link href="/products">Start Shopping <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Wishlist</h1>
          <p className="mt-1 text-slate-600">{items.length} items saved</p>
        </div>
        <Button variant="ghost" onClick={handleClear} className="text-red-500 hover:text-red-600">Clear All</Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <div key={item.productId} className="group overflow-hidden rounded-lg border bg-white shadow-sm transition-shadow hover:shadow-md">
            <Link href={`/products/${item.productId}`} className="relative block aspect-square overflow-hidden bg-slate-100">
              <Image src={item.image} alt={item.name} fill className="object-cover transition-transform duration-300 group-hover:scale-105" />
              {item.originalPrice && (
                <div className="absolute left-2 top-2 rounded-md bg-red-500 px-2 py-1 text-xs font-bold text-white">
                  -{Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}%
                </div>
              )}
            </Link>
            <div className="p-4">
              <Link href={`/products/${item.productId}`} className="mb-2 line-clamp-2 font-semibold text-slate-900 hover:text-orange-600">{item.name}</Link>
              <div className="mb-3"><RatingStars rating={item.rating} size="sm" /></div>
              <div className="mb-4 flex items-center gap-2">
                <span className="text-xl font-bold text-slate-900">${item.price.toFixed(2)}</span>
                {item.originalPrice && <span className="text-sm text-slate-500 line-through">${item.originalPrice.toFixed(2)}</span>}
              </div>
              <div className="flex gap-2">
                {item.inStock ? (
                  <Button onClick={() => handleMoveToCart(item)} className="flex-1 bg-orange-500 hover:bg-orange-600" size="sm">
                    <ShoppingCart className="mr-2 h-4 w-4" />Add to Cart
                  </Button>
                ) : (
                  <Button disabled className="flex-1" size="sm">Out of Stock</Button>
                )}
                <Button variant="outline" size="sm" onClick={() => handleRemove(item.productId)} className="text-red-500 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 text-center">
        <Button asChild variant="outline" size="lg"><Link href="/products">Continue Shopping</Link></Button>
      </div>
    </div>
  );
}
