'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/store/cart-store';
import { useAuthStore } from '@/lib/store/auth-store';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQuantity, clearCart, getTotalPrice, fetchCart } = useCartStore();
  const { isLoggedIn } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isLoggedIn) fetchCart();
  }, [isLoggedIn]);

  const handleUpdateQuantity = async (productId: string, newQty: number) => {
    if (newQty < 1) {
      await removeItem(productId);
      toast.success('Item removed from cart');
    } else if (newQty > 10) {
      toast.error('Maximum quantity is 10');
    } else {
      await updateQuantity(productId, newQty);
    }
  };

  const handleRemoveItem = async (productId: string) => {
    await removeItem(productId);
    toast.success('Item removed from cart');
  };

  const handleClearCart = async () => {
    await clearCart();
    toast.success('Cart cleared');
  };

  if (!mounted) return null;

  if (!isLoggedIn) return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <div className="rounded-lg bg-white p-12 text-center shadow-sm">
        <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-slate-400" />
        <h2 className="mb-2 text-2xl font-bold text-slate-900">Sign in to view your cart</h2>
        <p className="mb-6 text-slate-600">Your cart items are saved to your account.</p>
        <Button asChild className="bg-orange-500 hover:bg-orange-600">
          <Link href="/login">Sign In</Link>
        </Button>
      </div>
    </div>
  );

  const subtotal = getTotalPrice();
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (items.length === 0) return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <div className="rounded-lg bg-white p-12 text-center shadow-sm">
        <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-slate-400" />
        <h2 className="mb-2 text-2xl font-bold text-slate-900">Your cart is empty</h2>
        <p className="mb-6 text-slate-600">Looks like you haven't added anything yet.</p>
        <Button asChild className="bg-orange-500 hover:bg-orange-600">
          <Link href="/products">Continue Shopping <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Shopping Cart</h1>
        <Button variant="ghost" onClick={handleClearCart} className="text-red-500 hover:text-red-600">Clear Cart</Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-4 rounded-lg border bg-white p-4 shadow-sm">
              <Link href={`/products/${item.productId}`} className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <Link href={`/products/${item.productId}`} className="mb-1 line-clamp-2 font-semibold text-slate-900 hover:text-orange-600">
                    {item.name}
                  </Link>
                  <p className="text-lg font-bold text-slate-900">${item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}><Minus className="h-4 w-4" /></Button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <Button variant="outline" size="sm" onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}><Plus className="h-4 w-4" /></Button>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleRemoveItem(item.productId)} className="text-red-500 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-lg border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-slate-900">Order Summary</h2>
            <div className="space-y-3 border-b pb-4">
              <div className="flex justify-between text-slate-700"><span>Subtotal ({items.length} items)</span><span className="font-semibold">${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-slate-700"><span>Shipping</span><span className="font-semibold">{shipping === 0 ? <span className="text-green-600">FREE</span> : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between text-slate-700"><span>Tax (8%)</span><span className="font-semibold">${tax.toFixed(2)}</span></div>
            </div>
            <div className="my-4 flex justify-between text-xl font-bold text-slate-900"><span>Total</span><span>${total.toFixed(2)}</span></div>
            {shipping > 0 && (
              <div className="mb-4 rounded-lg bg-orange-50 p-3 text-sm text-orange-700">
                Add ${(50 - subtotal).toFixed(2)} more for FREE shipping!
              </div>
            )}
            <Button asChild className="w-full bg-orange-500 hover:bg-orange-600" size="lg">
              <Link href="/checkout">Proceed to Checkout <ArrowRight className="ml-2 h-5 w-5" /></Link>
            </Button>
            <Button asChild variant="outline" className="mt-3 w-full" size="lg">
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
