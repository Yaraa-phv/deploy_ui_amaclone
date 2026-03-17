'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCartStore } from '@/lib/store/cart-store';
import { useAuthStore } from '@/lib/store/auth-store';
import { ordersApi } from '@/lib/api';
import { CreditCard, Truck, Lock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { isLoggedIn, user } = useAuthStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    useAuthStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (mounted && !isLoggedIn) { router.push('/login'); }
  }, [mounted, isLoggedIn]);

  useEffect(() => {
    if (mounted && items.length === 0 && !orderPlaced) { router.push('/cart'); }
  }, [mounted, items.length, orderPlaced]);

  const [formData, setFormData] = useState({
    firstName: user?.name?.split(' ')[0] || '',
    lastName: user?.name?.split(' ').slice(1).join(' ') || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '', city: '', state: '', zip: '',
    cardNumber: '', cardName: '', expiry: '', cvv: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  const subtotal = getTotalPrice();
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const order = await ordersApi.create({
        total,
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          image: item.image,
        })),
        shippingAddress: {
          name: `${formData.firstName} ${formData.lastName}`,
          street: formData.address,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: 'USA',
        },
      });
      setOrderId(order.id);
      await clearCart();
      setOrderPlaced(true);
      toast.success('Order placed successfully!');
      setTimeout(() => router.push('/dashboard'), 3000);
    } catch {
      toast.error('Failed to place order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!mounted) return null;

  if (orderPlaced) return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-lg bg-white p-12 text-center shadow-lg">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
          <CheckCircle className="h-12 w-12 text-green-600" />
        </div>
        <h1 className="mb-4 text-3xl font-bold text-slate-900">Order Placed Successfully!</h1>
        <p className="mb-2 text-lg text-slate-700">Thank you for your order, {formData.firstName}!</p>
        <p className="mb-8 text-slate-600">A confirmation has been sent to {formData.email}</p>
        <div className="mb-6 rounded-lg bg-slate-50 p-6">
          <div className="mb-2 text-sm text-slate-600">Order Number</div>
          <div className="text-2xl font-bold text-slate-900">#{orderId}</div>
        </div>
        <p className="text-sm text-slate-600">Redirecting to your dashboard...</p>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold text-slate-900">Checkout</h1>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="rounded-lg border bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5 text-orange-500" />
                <h2 className="text-xl font-bold text-slate-900">Shipping Information</h2>
              </div>
              <div className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><Label htmlFor="firstName">First Name</Label><Input id="firstName" name="firstName" value={formData.firstName} onChange={handleInputChange} required className="mt-1" /></div>
                  <div><Label htmlFor="lastName">Last Name</Label><Input id="lastName" name="lastName" value={formData.lastName} onChange={handleInputChange} required className="mt-1" /></div>
                </div>
                <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} required className="mt-1" /></div>
                <div><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" value={formData.phone} onChange={handleInputChange} className="mt-1" /></div>
                <div><Label htmlFor="address">Street Address</Label><Input id="address" name="address" value={formData.address} onChange={handleInputChange} required className="mt-1" /></div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div><Label htmlFor="city">City</Label><Input id="city" name="city" value={formData.city} onChange={handleInputChange} required className="mt-1" /></div>
                  <div><Label htmlFor="state">State</Label><Input id="state" name="state" value={formData.state} onChange={handleInputChange} required className="mt-1" /></div>
                  <div><Label htmlFor="zip">ZIP</Label><Input id="zip" name="zip" value={formData.zip} onChange={handleInputChange} required className="mt-1" /></div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-orange-500" />
                <h2 className="text-xl font-bold text-slate-900">Payment Information</h2>
              </div>
              <div className="grid gap-4">
                <div><Label htmlFor="cardNumber">Card Number</Label><Input id="cardNumber" name="cardNumber" value={formData.cardNumber} onChange={handleInputChange} placeholder="1234 5678 9012 3456" required className="mt-1" /></div>
                <div><Label htmlFor="cardName">Cardholder Name</Label><Input id="cardName" name="cardName" value={formData.cardName} onChange={handleInputChange} required className="mt-1" /></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><Label htmlFor="expiry">Expiry Date</Label><Input id="expiry" name="expiry" value={formData.expiry} onChange={handleInputChange} placeholder="MM/YY" required className="mt-1" /></div>
                  <div><Label htmlFor="cvv">CVV</Label><Input id="cvv" name="cvv" value={formData.cvv} onChange={handleInputChange} placeholder="123" required className="mt-1" /></div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                <Lock className="h-4 w-4 text-green-600" /><span>Your payment information is secure and encrypted</span>
              </div>
            </div>

            <Button type="submit" disabled={isProcessing} className="w-full bg-orange-500 hover:bg-orange-600" size="lg">
              {isProcessing ? 'Processing...' : `Place Order — $${total.toFixed(2)}`}
            </Button>
          </form>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-lg border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-slate-900">Order Summary</h2>
            <div className="mb-4 max-h-64 space-y-3 overflow-y-auto">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  {item.image && (
                    <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="line-clamp-2 text-sm font-medium text-slate-900">{item.name}</div>
                    <div className="mt-1 text-sm text-slate-600">Qty: {item.quantity}</div>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>
            <div className="space-y-3 border-t pt-4">
              <div className="flex justify-between text-slate-700"><span>Subtotal</span><span className="font-semibold">${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-slate-700"><span>Shipping</span><span className="font-semibold">{shipping === 0 ? <span className="text-green-600">FREE</span> : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between text-slate-700"><span>Tax</span><span className="font-semibold">${tax.toFixed(2)}</span></div>
            </div>
            <div className="mt-4 flex justify-between border-t pt-4 text-xl font-bold text-slate-900">
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
