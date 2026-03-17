'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Package, Plus, Edit, Trash2, CheckCircle, Truck, Clock, DollarSign, ShoppingBag, Store } from 'lucide-react';
import { useAuthStore } from '@/lib/store/auth-store';
import { productsApi, ordersApi, categoriesApi, type Product, type Order, type Category } from '@/lib/api';
import { toast } from 'sonner';

export default function SellerDashboardPage() {
  const router = useRouter();
  const { isLoggedIn, isSeller, user } = useAuthStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Product form
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '', price: '', originalPrice: '', categoryId: '',
    brand: '', description: '', image: '', inStock: true,
  });

  useEffect(() => { useAuthStore.persist.rehydrate(); }, []);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    if (!isSeller) { router.push('/dashboard'); return; }
    setLoading(true);
    Promise.all([
      productsApi.getMyListings(),
      ordersApi.getAll(),
      categoriesApi.getAll(),
    ]).then(([prods, ords, cats]) => {
      setProducts(prods);
      setOrders(ords);
      setCategories(cats);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [isLoggedIn, isSeller]);

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: String(product.price),
      originalPrice: String(product.originalPrice || ''),
      categoryId: product.categoryId || '',
      brand: product.brand || '',
      description: product.description || '',
      image: product.image || '',
      inStock: product.inStock ?? true,
    });
    setShowForm(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try {
      await productsApi.delete(id);
      setProducts((p) => p.filter((prod) => prod.id !== id));
      toast.success('Product deleted');
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<Product> = {
      name: formData.name,
      price: parseFloat(formData.price),
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
      categoryId: formData.categoryId,
      category: categories.find((c) => c.id === formData.categoryId)?.name,
      brand: formData.brand,
      description: formData.description,
      image: formData.image,
      images: formData.image ? [formData.image] : [],
      inStock: formData.inStock,
    };
    try {
      if (editingProduct) {
        const updated = await productsApi.update(editingProduct.id, payload);
        setProducts((p) => p.map((prod) => prod.id === editingProduct.id ? updated : prod));
        toast.success('Product updated!');
      } else {
        const created = await productsApi.create(payload);
        setProducts((p) => [created, ...p]);
        toast.success('Product listed!');
      }
      setShowForm(false);
      setEditingProduct(null);
      setFormData({ name: '', price: '', originalPrice: '', categoryId: '', brand: '', description: '', image: '', inStock: true });
    } catch {
      toast.error('Failed to save product');
    }
  };

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      const updated = await ordersApi.updateStatus(orderId, status);
      setOrders((o) => o.map((ord) => ord.id === orderId ? updated : ord));
      toast.success(`Order status updated to ${status}`);
    } catch {
      toast.error('Failed to update status');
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

  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  if (loading) return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-slate-200" />)}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Store className="h-6 w-6 text-orange-500" />
            <h1 className="text-3xl font-bold text-slate-900">Seller Dashboard</h1>
          </div>
          <p className="text-slate-600">Welcome back, {user?.name}!</p>
        </div>
        <Button onClick={() => { setEditingProduct(null); setShowForm(true); }} className="bg-orange-500 hover:bg-orange-600">
          <Plus className="mr-2 h-4 w-4" />List New Product
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: <Package className="h-6 w-6 text-orange-500" />, label: 'Total Listings', value: products.length },
          { icon: <ShoppingBag className="h-6 w-6 text-blue-500" />, label: 'Total Orders', value: orders.length },
          { icon: <DollarSign className="h-6 w-6 text-green-500" />, label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}` },
        ].map(({ icon, label, value }) => (
          <div key={label} className="rounded-lg border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              {icon}
              <div>
                <div className="text-2xl font-bold text-slate-900">{value}</div>
                <div className="text-sm text-slate-600">{label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Product Form */}
      {showForm && (
        <div className="mb-8 rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            {editingProduct ? 'Edit Product' : 'List New Product'}
          </h2>
          <form onSubmit={handleFormSubmit} className="grid gap-4 sm:grid-cols-2">
            <div><Label>Product Name *</Label><Input value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} required className="mt-1" /></div>
            <div>
              <Label>Category</Label>
              <Select value={formData.categoryId} onValueChange={(v) => setFormData((p) => ({ ...p, categoryId: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Price *</Label><Input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))} required className="mt-1" /></div>
            <div><Label>Original Price (for discount)</Label><Input type="number" step="0.01" value={formData.originalPrice} onChange={(e) => setFormData((p) => ({ ...p, originalPrice: e.target.value }))} className="mt-1" /></div>
            <div><Label>Brand</Label><Input value={formData.brand} onChange={(e) => setFormData((p) => ({ ...p, brand: e.target.value }))} className="mt-1" /></div>
            <div><Label>Image URL</Label><Input value={formData.image} onChange={(e) => setFormData((p) => ({ ...p, image: e.target.value }))} className="mt-1" /></div>
            <div className="sm:col-span-2"><Label>Description</Label>
              <textarea value={formData.description} onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" rows={3} /></div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="inStock" checked={formData.inStock} onChange={(e) => setFormData((p) => ({ ...p, inStock: e.target.checked }))} />
              <Label htmlFor="inStock">In Stock</Label>
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <Button type="submit" className="bg-orange-500 hover:bg-orange-600">{editingProduct ? 'Update Product' : 'List Product'}</Button>
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingProduct(null); }}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      <Tabs defaultValue="products" className="space-y-6">
        <TabsList>
          <TabsTrigger value="products">My Products ({products.length})</TabsTrigger>
          <TabsTrigger value="orders">All Orders ({orders.length})</TabsTrigger>
        </TabsList>

        {/* Products tab */}
        <TabsContent value="products">
          <div className="rounded-lg border bg-white shadow-sm">
            {products.length === 0 ? (
              <div className="py-16 text-center">
                <Package className="mx-auto mb-4 h-12 w-12 text-slate-400" />
                <p className="text-slate-600">No products listed yet.</p>
                <Button onClick={() => setShowForm(true)} className="mt-4 bg-orange-500 hover:bg-orange-600">
                  <Plus className="mr-2 h-4 w-4" />List Your First Product
                </Button>
              </div>
            ) : (
              <div className="divide-y">
                {products.map((product) => (
                  <div key={product.id} className="flex items-center gap-4 p-4">
                    {product.image && (
                      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        <Image src={product.image} alt={product.name} fill className="object-cover" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 truncate">{product.name}</div>
                      <div className="text-sm text-slate-500">{product.category}</div>
                      <div className="text-sm font-semibold text-slate-900">${product.price.toFixed(2)}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${product.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {product.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                      <Button variant="outline" size="sm" onClick={() => handleEditProduct(product)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteProduct(product.id)} className="text-red-500 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Orders tab */}
        <TabsContent value="orders">
          <div className="rounded-lg border bg-white shadow-sm">
            {orders.length === 0 ? (
              <div className="py-16 text-center">
                <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-slate-400" />
                <p className="text-slate-600">No orders yet.</p>
              </div>
            ) : (
              <div className="divide-y">
                {orders.map((order) => (
                  <div key={order.id} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="font-semibold text-slate-900">#{order.id}</span>
                        <span className="ml-3 text-sm text-slate-500">{order.date}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-slate-900">${(order.total || 0).toFixed(2)}</span>
                        <Select value={order.status} onValueChange={(v) => handleUpdateStatus(order.id, v)}>
                          <SelectTrigger className={`w-36 text-xs ${getStatusColor(order.status || '')}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Processing">Processing</SelectItem>
                            <SelectItem value="Shipped">Shipped</SelectItem>
                            <SelectItem value="Delivered">Delivered</SelectItem>
                            <SelectItem value="Cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    {order.items && (
                      <div className="text-sm text-slate-600">
                        {order.items.map((item, i) => (
                          <span key={i}>{i > 0 && ', '}{item.name} ×{item.quantity}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
