'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Package, MapPin, Edit, CheckCircle, Truck, Clock, Save, X } from 'lucide-react';
import { useAuthStore } from '@/lib/store/auth-store';
import { ordersApi, usersApi, type Order, type UserDTO } from '@/lib/api';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const { isLoggedIn, user: authUser, updateUser } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<UserDTO | null>(null);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    useAuthStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (!isLoggedIn || !authUser) { router.push('/login'); return; }
    setLoading(true);
    Promise.all([
      ordersApi.getMyOrders(),
      usersApi.getById(authUser.id),
    ]).then(([ords, usr]) => {
      setOrders(ords);
      setUser(usr);
      setEditData({ name: usr.name, phone: usr.phone || '' });
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [isLoggedIn, authUser]);

  const handleSaveProfile = async () => {
    if (!user) return;
    try {
      const updated = await usersApi.update(user.id, { ...user, ...editData });
      setUser(updated);
      updateUser(updated);
      setEditing(false);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Delivered': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'Shipped': return <Truck className="h-5 w-5 text-blue-600" />;
      case 'Processing': return <Clock className="h-5 w-5 text-orange-500" />;
      default: return <Package className="h-5 w-5 text-slate-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'bg-green-100 text-green-700';
      case 'Shipped': return 'bg-blue-100 text-blue-700';
      case 'Processing': return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  if (loading) return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-lg bg-slate-200" />)}
      </div>
    </div>
  );

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">My Account</h1>
        <p className="mt-1 text-slate-600">Manage your account and view your orders</p>
      </div>

      <Tabs defaultValue="orders" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="addresses">Addresses</TabsTrigger>
        </TabsList>

        {/* Orders */}
        <TabsContent value="orders" className="space-y-4">
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-slate-900">Order History</h2>
            {orders.length === 0 ? (
              <div className="py-12 text-center">
                <Package className="mx-auto mb-4 h-12 w-12 text-slate-400" />
                <p className="text-slate-600">No orders yet.</p>
                <Button asChild className="mt-4 bg-orange-500 hover:bg-orange-600">
                  <Link href="/products">Start Shopping</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="rounded-lg border p-4 transition-shadow hover:shadow-md">
                    <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <span className="font-semibold text-slate-900">Order #{order.id}</span>
                          <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(order.status || '')}`}>
                            {getStatusIcon(order.status || '')}
                            {order.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600">{order.date}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-slate-900">${(order.total || 0).toFixed(2)}</div>
                        <p className="text-sm text-slate-600">{order.items?.length || 0} item(s)</p>
                      </div>
                    </div>
                    {order.items && (
                      <div className="space-y-3 border-t pt-4">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex gap-3">
                            {item.image && (
                              <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                                <Image src={item.image} alt={item.name} fill className="object-cover" />
                              </div>
                            )}
                            <div className="flex-1">
                              <div className="font-medium text-slate-900">{item.name}</div>
                              <div className="mt-1 text-sm text-slate-600">Qty: {item.quantity} × ${item.price.toFixed(2)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Profile */}
        <TabsContent value="profile">
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Profile Information</h2>
              {!editing ? (
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  <Edit className="mr-2 h-4 w-4" />Edit Profile
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveProfile} className="bg-orange-500 hover:bg-orange-600">
                    <Save className="mr-2 h-4 w-4" />Save
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                    <X className="mr-2 h-4 w-4" />Cancel
                  </Button>
                </div>
              )}
            </div>

            <div className="mb-6 flex items-center gap-4">
              {user.avatar ? (
                <div className="relative h-20 w-20 overflow-hidden rounded-full bg-slate-100">
                  <Image src={user.avatar} alt={user.name} fill className="object-cover" />
                </div>
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-100">
                  <User className="h-10 w-10 text-orange-500" />
                </div>
              )}
              <div>
                <div className="text-xl font-bold text-slate-900">{user.name}</div>
                <div className="text-slate-600">Member since {user.memberSince}</div>
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${user.role === 'ROLE_SELLER' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                  {user.role === 'ROLE_SELLER' ? 'Seller' : 'Customer'}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Full Name</Label>
                <Input value={editing ? editData.name : user.name}
                  onChange={(e) => setEditData((p) => ({ ...p, name: e.target.value }))}
                  disabled={!editing} className="mt-1" />
              </div>
              <div>
                <Label>Email Address</Label>
                <Input value={user.email} disabled className="mt-1" />
              </div>
              <div>
                <Label>Phone Number</Label>
                <Input value={editing ? editData.phone : (user.phone || '')}
                  onChange={(e) => setEditData((p) => ({ ...p, phone: e.target.value }))}
                  disabled={!editing} className="mt-1" />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Addresses */}
        <TabsContent value="addresses">
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Saved Addresses</h2>
            </div>
            {user.addresses && user.addresses.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {user.addresses.map((address) => (
                  <div key={address.id} className="rounded-lg border p-4">
                    {address.isDefault && (
                      <span className="mb-2 inline-block rounded bg-orange-100 px-2 py-1 text-xs font-medium text-orange-700">Default Address</span>
                    )}
                    <div className="font-semibold text-slate-900">{address.name}</div>
                    <div className="mt-2 space-y-1 text-sm text-slate-600">
                      <p>{address.street}</p>
                      <p>{address.city}, {address.state} {address.zip}</p>
                      <p>{address.country}</p>
                      {address.phone && <p>{address.phone}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <MapPin className="mx-auto mb-3 h-10 w-10 text-slate-400" />
                <p className="text-slate-600">No addresses saved yet.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
