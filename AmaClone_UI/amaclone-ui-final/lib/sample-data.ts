import categoriesJson from '@/data/categories.json';
import ordersJson from '@/data/orders.json';
import productsJson from '@/data/products.json';
import reviewsJson from '@/data/reviews.json';
import userJson from '@/data/user.json';
import {
  addDemoDeletedSeedId,
  appendDemoOrder,
  appendDemoReview,
  loadDemoCart,
  loadDemoDeletedSeedIds,
  loadDemoExtraOrders,
  loadDemoExtraReviews,
  loadDemoSellerProducts,
  loadDemoUsersById,
  loadDemoWishlist,
  SAMPLE_TOKEN_PREFIX,
  saveDemoCart,
  saveDemoSellerProducts,
  saveDemoUser,
  saveDemoWishlist,
} from '@/lib/sample-session';
import type {
  AddToCartRequest,
  AddToWishlistRequest,
  AuthResponse,
  CartItemDTO,
  Category,
  Order,
  Product,
  RegisterData,
  Review,
  UserDTO,
  WishlistItemDTO,
} from '@/lib/api';

const products = productsJson as Product[];
const categories = categoriesJson as Category[];
const baseOrders = ordersJson as Order[];

const reviewsMap = reviewsJson as Record<string, Review[]>;

const customerUser: UserDTO = {
  ...(userJson as Omit<UserDTO, 'role'>),
  role: 'ROLE_CUSTOMER',
};

const sellerUser: UserDTO = {
  id: 'seller-001',
  name: 'Jane Smith',
  email: 'jane.smith@example.com',
  avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
  phone: '+1 (555) 200-3344',
  memberSince: '2023-06-01',
  role: 'ROLE_SELLER',
  addresses: [
    {
      id: 'addr-s-1',
      name: 'Jane Smith',
      street: '99 Commerce Rd',
      city: 'Seattle',
      state: 'WA',
      zip: '98101',
      country: 'USA',
      isDefault: true,
    },
  ],
};

const DEMO_ACCOUNTS: Record<string, { password: string; user: UserDTO }> = {
  'john.doe@example.com': { password: 'pass123', user: customerUser },
  'jane.smith@example.com': { password: 'pass123', user: sellerUser },
};

function filterProducts(params?: Record<string, string>): Product[] {
  let list = [...products];
  if (!params) return list;
  const search = params.search?.toLowerCase();
  const categoryId = params.categoryId;
  if (search) {
    list = list.filter((p) => p.name.toLowerCase().includes(search));
  }
  if (categoryId) {
    list = list.filter((p) => p.categoryId === categoryId);
  }
  return list;
}

export function sampleProductsGetAll(params?: Record<string, string>): Product[] {
  return filterProducts(params);
}

export function sampleProductGetById(id: string): Product {
  const p = products.find((x) => x.id === id);
  if (!p) throw new Error('Product not found');
  return p;
}

export function sampleCategoriesGetAll(): Category[] {
  return [...categories];
}

export function sampleReviewsByProduct(productId: string): Review[] {
  const base = reviewsMap[productId] ?? [];
  const extra = loadDemoExtraReviews()[productId] ?? [];
  return [...extra, ...base];
}

export function sampleAuthLogin(email: string, password: string): AuthResponse {
  const row = DEMO_ACCOUNTS[email.toLowerCase()];
  if (!row || row.password !== password) {
    throw new Error('Invalid email or password');
  }
  return {
    token: `${SAMPLE_TOKEN_PREFIX}${row.user.id}`,
    type: 'Bearer',
    user: { ...row.user },
  };
}

export function sampleAuthRegister(data: RegisterData): AuthResponse {
  const email = data.email.toLowerCase();
  if (DEMO_ACCOUNTS[email]) {
    throw new Error('Email already registered');
  }
  const user: UserDTO = {
    id: `demo-${email.replace(/[^a-z0-9]/gi, '-')}-${Date.now()}`,
    name: data.name,
    email: data.email,
    phone: data.phone,
    memberSince: new Date().toISOString().slice(0, 10),
    role: data.role,
    addresses: [],
  };
  saveDemoUser(user);
  return {
    token: `${SAMPLE_TOKEN_PREFIX}${user.id}`,
    type: 'Bearer',
    user,
  };
}

export function sampleUserGetById(id: string): UserDTO {
  const extra = loadDemoUsersById()[id];
  if (extra) return { ...extra };
  if (id === customerUser.id) return { ...customerUser };
  if (id === sellerUser.id) return { ...sellerUser };
  throw new Error('User not found');
}

export function sampleUserUpdate(id: string, partial: Partial<UserDTO>): UserDTO {
  const base = sampleUserGetById(id);
  const u = { ...base, ...partial, addresses: partial.addresses ?? base.addresses };
  saveDemoUser(u);
  return u;
}

export function sampleOrdersMyOrders(userId: string): Order[] {
  const extra = loadDemoExtraOrders();
  const merged = [...extra, ...baseOrders];
  return merged.filter((o) => !o.userId || o.userId === userId);
}

export function sampleOrdersAll(): Order[] {
  const extra = loadDemoExtraOrders();
  return [...extra, ...baseOrders];
}

export function sampleOrderCreate(order: Partial<Order>): Order {
  const id = `ORD-DEMO-${Date.now()}`;
  const created: Order = {
    id,
    date: new Date().toISOString().slice(0, 10),
    status: 'Processing',
    total: order.total,
    items: order.items,
    shippingAddress: order.shippingAddress,
    userId: order.userId,
  };
  appendDemoOrder(created);
  return created;
}

export function sampleOrderGetById(id: string): Order {
  const all = [...loadDemoExtraOrders(), ...baseOrders];
  const o = all.find((x) => x.id === id);
  if (!o) throw new Error('Order not found');
  return o;
}

export function sampleOrderUpdateStatus(id: string, status: string): Order {
  const o = sampleOrderGetById(id);
  return { ...o, status };
}

export function sampleProductsMyListings(): Product[] {
  const deleted = new Set(loadDemoDeletedSeedIds());
  const seed = products
    .slice(0, 4)
    .filter((p) => !deleted.has(p.id))
    .map((p) => ({ ...p, sellerId: sellerUser.id }));
  const persisted = loadDemoSellerProducts();
  const byId = new Map<string, Product>();
  for (const p of seed) byId.set(p.id, p);
  for (const p of persisted) byId.set(p.id, p);
  return Array.from(byId.values());
}

export function sampleProductCreate(payload: Partial<Product>): Product {
  const list = loadDemoSellerProducts();
  const created: Product = {
    ...payload,
    id: `p-${Date.now()}`,
    sellerId: sellerUser.id,
    name: payload.name || 'Product',
    price: payload.price ?? 0,
  } as Product;
  saveDemoSellerProducts([created, ...list]);
  return created;
}

export function sampleProductUpdate(id: string, payload: Partial<Product>): Product {
  const seed = products.find((p) => p.id === id);
  const list = loadDemoSellerProducts();
  const fromPersisted = list.find((p) => p.id === id);
  const base = fromPersisted || (seed ? { ...seed, sellerId: sellerUser.id } : null);
  if (!base) throw new Error('Product not found');
  const updated = { ...base, ...payload, id };
  const without = list.filter((p) => p.id !== id);
  saveDemoSellerProducts([updated, ...without]);
  return updated;
}

export function sampleProductDelete(id: string): void {
  const seedIds = new Set(products.slice(0, 4).map((p) => p.id));
  if (seedIds.has(id)) {
    addDemoDeletedSeedId(id);
    const list = loadDemoSellerProducts().filter((p) => p.id !== id);
    saveDemoSellerProducts(list);
    return;
  }
  const list = loadDemoSellerProducts().filter((p) => p.id !== id);
  saveDemoSellerProducts(list);
}

export function sampleReviewCreate(
  review: Partial<Review> & { productId: string },
  userName: string
): Review {
  const created: Review = {
    id: `rev-${Date.now()}`,
    productId: review.productId,
    userName,
    rating: review.rating ?? 5,
    title: review.title,
    comment: review.comment,
    date: new Date().toISOString().slice(0, 10),
    verified: true,
    helpful: 0,
  };
  appendDemoReview(review.productId, created);
  return created;
}

export function tokenUserId(token: string): string | null {
  if (!token.startsWith(SAMPLE_TOKEN_PREFIX)) return null;
  return token.slice(SAMPLE_TOKEN_PREFIX.length);
}

export function sampleCartGet(): CartItemDTO[] {
  return loadDemoCart();
}

export function sampleCartAdd(item: AddToCartRequest): CartItemDTO {
  const cur = loadDemoCart();
  const existing = cur.find((i) => i.productId === item.productId);
  let next: CartItemDTO[];
  if (existing) {
    next = cur.map((i) =>
      i.productId === item.productId
        ? { ...i, quantity: i.quantity + item.quantity }
        : i
    );
  } else {
    const row: CartItemDTO = {
      id: item.productId,
      productId: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      inStock: item.inStock ?? true,
      quantity: item.quantity,
    };
    next = [...cur, row];
  }
  saveDemoCart(next);
  return next.find((i) => i.productId === item.productId)!;
}

export function sampleCartUpdate(productId: string, quantity: number): CartItemDTO {
  const cur = loadDemoCart();
  const next = cur.map((i) =>
    i.productId === productId ? { ...i, quantity } : i
  );
  saveDemoCart(next);
  const row = next.find((i) => i.productId === productId);
  if (!row) throw new Error('Not in cart');
  return row;
}

export function sampleCartRemove(productId: string): void {
  saveDemoCart(loadDemoCart().filter((i) => i.productId !== productId));
}

export function sampleCartClear(): void {
  saveDemoCart([]);
}

export function sampleWishlistGet(): WishlistItemDTO[] {
  return loadDemoWishlist();
}

export function sampleWishlistAdd(item: AddToWishlistRequest): WishlistItemDTO {
  const cur = loadDemoWishlist();
  const hit = cur.find((i) => i.productId === item.productId);
  if (hit) return hit;
  const row: WishlistItemDTO = {
    id: item.productId,
    productId: item.productId,
    name: item.name,
    price: item.price,
    originalPrice: item.originalPrice,
    image: item.image,
    rating: item.rating,
    inStock: item.inStock ?? true,
  };
  saveDemoWishlist([...cur, row]);
  return row;
}

export function sampleWishlistRemove(productId: string): void {
  saveDemoWishlist(loadDemoWishlist().filter((i) => i.productId !== productId));
}

export function sampleWishlistCheck(productId: string): { inWishlist: boolean } {
  return { inWishlist: loadDemoWishlist().some((i) => i.productId === productId) };
}
