import {
  sampleAuthLogin,
  sampleAuthRegister,
  sampleCartAdd,
  sampleCartClear,
  sampleCartGet,
  sampleCartRemove,
  sampleCartUpdate,
  sampleCategoriesGetAll,
  sampleOrderCreate,
  sampleOrderGetById,
  sampleOrderUpdateStatus,
  sampleOrdersAll,
  sampleOrdersMyOrders,
  sampleProductCreate,
  sampleProductDelete,
  sampleProductGetById,
  sampleProductsGetAll,
  sampleProductsMyListings,
  sampleProductUpdate,
  sampleReviewCreate,
  sampleReviewsByProduct,
  sampleUserGetById,
  sampleUserUpdate,
  sampleWishlistAdd,
  sampleWishlistCheck,
  sampleWishlistGet,
  sampleWishlistRemove,
} from '@/lib/sample-data';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://amaclone-etgx.onrender.com/api';

/** When true, never calls the network; uses bundled JSON + local demo session only. */
function useSampleDataOnly(): boolean {
  return process.env.NEXT_PUBLIC_USE_SAMPLE_DATA_ONLY === 'true';
}

/** When not false, failed API calls fall back to sample data (default: enabled for demos). */
function apiSampleFallbackEnabled(): boolean {
  return process.env.NEXT_PUBLIC_API_SAMPLE_FALLBACK !== 'false';
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

function getPersistedAuthUserId(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = localStorage.getItem('auth-storage');
    if (!raw) return undefined;
    const p = JSON.parse(raw);
    return p?.state?.user?.id as string | undefined;
  } catch {
    return undefined;
  }
}

function getPersistedAuthUserName(): string {
  if (typeof window === 'undefined') return 'Guest';
  try {
    const raw = localStorage.getItem('auth-storage');
    if (!raw) return 'Guest';
    const p = JSON.parse(raw);
    return (p?.state?.user?.name as string) || 'Guest';
  } catch {
    return 'Guest';
  }
}

/** Thrown for non-OK HTTP responses so we can avoid sample fallback on auth/client errors. */
export class ApiHttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiHttpError';
  }
}

function isRecoverableApiFailure(e: unknown): boolean {
  if (e instanceof TypeError) return true;
  if (e instanceof ApiHttpError) {
    return e.status >= 500 || e.status === 408 || e.status === 429;
  }
  const msg = e instanceof Error ? e.message : String(e);
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(msg)) return true;
  return false;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch (e) {
    throw e instanceof Error ? e : new Error('Network error');
  }

  if (res.status === 204) return null as T;
  if (!res.ok) {
    const err = await res.text();
    throw new ApiHttpError(res.status, err || `Request failed: ${res.status}`);
  }
  return res.json();
}

async function tryOrSample<T>(
  apiCall: () => Promise<T>,
  sampleCall: () => T | Promise<T>
): Promise<T> {
  if (typeof window !== 'undefined' && useSampleDataOnly()) {
    return sampleCall();
  }
  try {
    return await apiCall();
  } catch (e) {
    if (
      typeof window !== 'undefined' &&
      apiSampleFallbackEnabled() &&
      isRecoverableApiFailure(e)
    ) {
      return sampleCall();
    }
    throw e instanceof Error ? e : new Error('Request failed');
  }
}

async function tryAuthOrSample(
  apiCall: () => Promise<AuthResponse>,
  sampleCall: () => AuthResponse
): Promise<AuthResponse> {
  if (typeof window !== 'undefined' && useSampleDataOnly()) {
    return sampleCall();
  }
  try {
    return await apiCall();
  } catch (e) {
    if (e instanceof ApiHttpError && (e.status === 400 || e.status === 401 || e.status === 403 || e.status === 409)) {
      throw e;
    }
    if (typeof window !== 'undefined' && apiSampleFallbackEnabled() && isRecoverableApiFailure(e)) {
      return sampleCall();
    }
    throw e instanceof Error ? e : new Error('Request failed');
  }
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    tryAuthOrSample(
      () =>
        request<AuthResponse>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }),
      () => sampleAuthLogin(email, password)
    ),
  register: (data: RegisterData) =>
    tryAuthOrSample(
      () =>
        request<AuthResponse>('/auth/register', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      () => sampleAuthRegister(data)
    ),
};

// ── Products ──────────────────────────────────────────────────────────────────
export const productsApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return tryOrSample(
      () => request<Product[]>(`/products${qs}`),
      () => sampleProductsGetAll(params)
    );
  },
  getById: (id: string) =>
    tryOrSample(
      () => request<Product>(`/products/${id}`),
      () => sampleProductGetById(id)
    ),
  getByCategory: (categoryId: string) =>
    tryOrSample(
      () => request<Product[]>(`/products/category/${categoryId}`),
      () => sampleProductsGetAll({ categoryId })
    ),
  getMyListings: () =>
    tryOrSample(
      () => request<Product[]>('/products/my-listings'),
      () => sampleProductsMyListings()
    ),
  create: (product: Partial<Product>) =>
    tryOrSample(
      () => request<Product>('/products', { method: 'POST', body: JSON.stringify(product) }),
      () => sampleProductCreate(product)
    ),
  update: (id: string, product: Partial<Product>) =>
    tryOrSample(
      () =>
        request<Product>(`/products/${id}`, {
          method: 'PUT',
          body: JSON.stringify(product),
        }),
      () => sampleProductUpdate(id, product)
    ),
  delete: (id: string) =>
    tryOrSample(
      () => request<void>(`/products/${id}`, { method: 'DELETE' }),
      () => {
        sampleProductDelete(id);
      }
    ),
};

// ── Categories ────────────────────────────────────────────────────────────────
export const categoriesApi = {
  getAll: () =>
    tryOrSample(
      () => request<Category[]>('/categories'),
      () => sampleCategoriesGetAll()
    ),
  getById: (id: string) =>
    tryOrSample(
      () => request<Category>(`/categories/${id}`),
      () => {
        const c = sampleCategoriesGetAll().find((x) => x.id === id);
        if (!c) throw new Error('Category not found');
        return c;
      }
    ),
  create: (category: Partial<Category>) =>
    tryOrSample(
      () =>
        request<Category>('/categories', {
          method: 'POST',
          body: JSON.stringify(category),
        }),
      () => ({ id: `cat-${Date.now()}`, name: category.name || '', ...category } as Category)
    ),
  update: (id: string, category: Partial<Category>) =>
    tryOrSample(
      () =>
        request<Category>(`/categories/${id}`, {
          method: 'PUT',
          body: JSON.stringify(category),
        }),
      () => {
        const c = sampleCategoriesGetAll().find((x) => x.id === id);
        if (!c) throw new Error('Category not found');
        return { ...c, ...category, id };
      }
    ),
  delete: (id: string) =>
    tryOrSample(
      () => request<void>(`/categories/${id}`, { method: 'DELETE' }),
      () => {
        void id;
      }
    ),
};

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewsApi = {
  getByProduct: (productId: string) =>
    tryOrSample(
      () => request<Review[]>(`/reviews/product/${productId}`),
      () => sampleReviewsByProduct(productId)
    ),
  create: (review: Partial<Review> & { productId: string }) =>
    tryOrSample(
      () => request<Review>('/reviews', { method: 'POST', body: JSON.stringify(review) }),
      () => sampleReviewCreate(review, getPersistedAuthUserName())
    ),
  update: (id: string, review: Partial<Review>) =>
    tryOrSample(
      () =>
        request<Review>(`/reviews/${id}`, {
          method: 'PUT',
          body: JSON.stringify(review),
        }),
      () => ({ id, ...review } as Review)
    ),
  delete: (id: string) =>
    tryOrSample(
      () => request<void>(`/reviews/${id}`, { method: 'DELETE' }),
      () => {
        void id;
      }
    ),
};

// ── Cart ──────────────────────────────────────────────────────────────────────
export const cartApi = {
  get: () =>
    tryOrSample(
      () => request<CartItemDTO[]>('/cart'),
      () => sampleCartGet()
    ),
  add: (item: AddToCartRequest) =>
    tryOrSample(
      () =>
        request<CartItemDTO>('/cart', {
          method: 'POST',
          body: JSON.stringify(item),
        }),
      () => sampleCartAdd(item)
    ),
  update: (productId: string, quantity: number) =>
    tryOrSample(
      () =>
        request<CartItemDTO>(`/cart/${productId}`, {
          method: 'PATCH',
          body: JSON.stringify({ quantity }),
        }),
      () => sampleCartUpdate(productId, quantity)
    ),
  remove: (productId: string) =>
    tryOrSample(
      () => request<void>(`/cart/${productId}`, { method: 'DELETE' }),
      () => {
        sampleCartRemove(productId);
      }
    ),
  clear: () =>
    tryOrSample(
      () => request<void>('/cart', { method: 'DELETE' }),
      () => {
        sampleCartClear();
      }
    ),
};

// ── Wishlist ──────────────────────────────────────────────────────────────────
export const wishlistApi = {
  get: () =>
    tryOrSample(
      () => request<WishlistItemDTO[]>('/wishlist'),
      () => sampleWishlistGet()
    ),
  add: (item: AddToWishlistRequest) =>
    tryOrSample(
      () =>
        request<WishlistItemDTO>('/wishlist', {
          method: 'POST',
          body: JSON.stringify(item),
        }),
      () => sampleWishlistAdd(item)
    ),
  remove: (productId: string) =>
    tryOrSample(
      () => request<void>(`/wishlist/${productId}`, { method: 'DELETE' }),
      () => {
        sampleWishlistRemove(productId);
      }
    ),
  check: (productId: string) =>
    tryOrSample(
      () => request<{ inWishlist: boolean }>(`/wishlist/${productId}/check`),
      () => sampleWishlistCheck(productId)
    ),
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const ordersApi = {
  getAll: (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return tryOrSample(
      () => request<Order[]>(`/orders${qs}`),
      () => {
        let list = sampleOrdersAll();
        if (status) list = list.filter((o) => o.status === status);
        return list;
      }
    );
  },
  getMyOrders: () =>
    tryOrSample(
      () => request<Order[]>('/orders/my-orders'),
      () => {
        const uid = getPersistedAuthUserId() || 'user-001';
        return sampleOrdersMyOrders(uid);
      }
    ),
  getById: (id: string) =>
    tryOrSample(
      () => request<Order>(`/orders/${id}`),
      () => sampleOrderGetById(id)
    ),
  create: (order: Partial<Order>) =>
    tryOrSample(
      () => request<Order>('/orders', { method: 'POST', body: JSON.stringify(order) }),
      () =>
        sampleOrderCreate({
          ...order,
          userId: getPersistedAuthUserId(),
        })
    ),
  updateStatus: (id: string, status: string) =>
    tryOrSample(
      () =>
        request<Order>(`/orders/${id}/status`, {
          method: 'PATCH',
          body: JSON.stringify(status),
        }),
      () => sampleOrderUpdateStatus(id, status)
    ),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersApi = {
  getById: (id: string) =>
    tryOrSample(
      () => request<UserDTO>(`/users/${id}`),
      () => sampleUserGetById(id)
    ),
  update: (id: string, user: Partial<UserDTO>) =>
    tryOrSample(
      () =>
        request<UserDTO>(`/users/${id}`, {
          method: 'PUT',
          body: JSON.stringify(user),
        }),
      () => sampleUserUpdate(id, user)
    ),
  addAddress: (id: string, address: Address) =>
    tryOrSample(
      () =>
        request<UserDTO>(`/users/${id}/addresses`, {
          method: 'POST',
          body: JSON.stringify(address),
        }),
      () => {
        const u = sampleUserGetById(id);
        const nextAddr = [...(u.addresses || []), { ...address, id: `addr-${Date.now()}` }];
        return sampleUserUpdate(id, { addresses: nextAddr });
      }
    ),
};

// ── Types ─────────────────────────────────────────────────────────────────────
export interface AuthResponse {
  token: string;
  type: string;
  user: UserDTO;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'ROLE_CUSTOMER' | 'ROLE_SELLER';
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  memberSince?: string;
  role: string;
  addresses: Address[];
}

export interface Address {
  id?: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  isDefault?: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category?: string;
  categoryId?: string;
  rating?: number;
  reviews?: number;
  image?: string;
  images?: string[];
  description?: string;
  features?: string[];
  inStock?: boolean;
  brand?: string;
  sellerId?: string;
}

export interface Category {
  id: string;
  name: string;
  image?: string;
  description?: string;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  title?: string;
  comment?: string;
  date?: string;
  verified?: boolean;
  helpful?: number;
}

export interface CartItemDTO {
  id: string;
  productId: string;
  name: string;
  price: number;
  image?: string;
  inStock?: boolean;
  quantity: number;
}

export interface WishlistItemDTO {
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image?: string;
  rating?: number;
  inStock?: boolean;
}

export interface AddToCartRequest {
  productId: string;
  name: string;
  price: number;
  image?: string;
  inStock?: boolean;
  quantity: number;
}

export interface AddToWishlistRequest {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image?: string;
  rating?: number;
  inStock?: boolean;
}

export interface Order {
  id: string;
  date?: string;
  status?: string;
  total?: number;
  userId?: string;
  items?: OrderItem[];
  shippingAddress?: ShippingAddress;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface ShippingAddress {
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}
