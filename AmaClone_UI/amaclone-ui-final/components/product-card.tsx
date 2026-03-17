'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Star, Heart, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/store/cart-store';
import { useWishlistStore } from '@/lib/store/wishlist-store';
import { useAuthStore } from '@/lib/store/auth-store';
import { toast } from 'sonner';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    image?: string;
    rating?: number;
    reviews?: number;
    inStock?: boolean;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addItem: addToCart } = useCartStore();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();
  const { isLoggedIn } = useAuthStore();

  const inWishlist = isInWishlist(product.id);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      toast.error('Please sign in to add items to cart');
      router.push('/login');
      return;
    }
    await addToCart({
      productId: product.id,
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image || '',
      inStock: product.inStock ?? true,
    });
    toast.success('Added to cart!');
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      toast.error('Please sign in to save items');
      router.push('/login');
      return;
    }
    if (inWishlist) {
      await removeFromWishlist(product.id);
      toast.success('Removed from wishlist');
    } else {
      await addToWishlist({
        productId: product.id,
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.image || '',
        rating: product.rating ?? 0,
        inStock: product.inStock ?? true,
      });
      toast.success('Added to wishlist!');
    }
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link href={`/products/${product.id}`}>
      <div className="group relative overflow-hidden rounded-lg border bg-white shadow-sm transition-all hover:shadow-lg">
        <div className="relative aspect-square overflow-hidden bg-slate-100">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-slate-200">
              <ShoppingCart className="h-12 w-12 text-slate-400" />
            </div>
          )}
          {discount > 0 && (
            <div className="absolute left-2 top-2 rounded-md bg-red-500 px-2 py-1 text-xs font-bold text-white">
              -{discount}%
            </div>
          )}
          <button
            onClick={handleWishlistToggle}
            className="absolute right-2 top-2 rounded-full bg-white p-2 shadow-md transition-colors hover:bg-slate-100"
          >
            <Heart className={`h-5 w-5 ${inWishlist ? 'fill-red-500 text-red-500' : 'text-slate-600'}`} />
          </button>
        </div>

        <div className="p-4">
          <h3 className="mb-2 line-clamp-2 text-sm font-medium text-slate-900 group-hover:text-orange-600">
            {product.name}
          </h3>

          {(product.rating !== undefined || product.reviews !== undefined) && (
            <div className="mb-2 flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-orange-400 text-orange-400" />
                <span className="text-sm font-medium text-slate-700">{product.rating ?? 0}</span>
              </div>
              {product.reviews !== undefined && (
                <span className="text-xs text-slate-500">({product.reviews.toLocaleString()})</span>
              )}
            </div>
          )}

          <div className="mb-3 flex items-center gap-2">
            <span className="text-xl font-bold text-slate-900">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-sm text-slate-500 line-through">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>

          {product.inStock !== false ? (
            <Button onClick={handleAddToCart} className="w-full bg-orange-500 hover:bg-orange-600" size="sm">
              <ShoppingCart className="mr-2 h-4 w-4" />Add to Cart
            </Button>
          ) : (
            <Button disabled className="w-full" size="sm">Out of Stock</Button>
          )}
        </div>
      </div>
    </Link>
  );
}
