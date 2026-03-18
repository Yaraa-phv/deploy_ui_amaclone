const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://amaclone-etgx.onrender.com/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 204) return null as T;
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `Request failed: ${res.status}`);
  }
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (data: RegisterData) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ── Products ──────────────────────────────────────────────────────────────────
export const productsApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<Product[]>(`/products${qs}`);
  },
  getById: (id: string) => request<Product>(`/products/${id}`),
  getByCategory: (categoryId: string) =>
    request<Product[]>(`/products/category/${categoryId}`),
  getMyListings: () => request<Product[]>('/products/my-listings'),
  create: (product: Partial<Product>) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify(product) }),
  update: (id: string, product: Partial<Product>) =>
    request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(product) }),
  delete: (id: string) => request<void>(`/products/${id}`, { method: 'DELETE' }),
};

// ── Categories ────────────────────────────────────────────────────────────────
export const categoriesApi = {
  getAll: () => request<Category[]>('/categories'),
  getById: (id: string) => request<Category>(`/categories/${id}`),
  create: (category: Partial<Category>) =>
    request<Category>('/categories', { method: 'POST', body: JSON.stringify(category) }),
  update: (id: string, category: Partial<Category>) =>
    request<Category>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(category) }),
  delete: (id: string) => request<void>(`/categories/${id}`, { method: 'DELETE' }),
};

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewsApi = {
  getByProduct: (productId: string) =>
    request<Review[]>(`/reviews/product/${productId}`),
  create: (review: Partial<Review>) =>
    request<Review>('/reviews', { method: 'POST', body: JSON.stringify(review) }),
  update: (id: string, review: Partial<Review>) =>
    request<Review>(`/reviews/${id}`, { method: 'PUT', body: JSON.stringify(review) }),
  delete: (id: string) => request<void>(`/reviews/${id}`, { method: 'DELETE' }),
};

// ── Cart ──────────────────────────────────────────────────────────────────────
export const cartApi = {
  get: () => request<CartItemDTO[]>('/cart'),
  add: (item: AddToCartRequest) =>
    request<CartItemDTO>('/cart', { method: 'POST', body: JSON.stringify(item) }),
  update: (productId: string, quantity: number) =>
    request<CartItemDTO>(`/cart/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    }),
  remove: (productId: string) =>
    request<void>(`/cart/${productId}`, { method: 'DELETE' }),
  clear: () => request<void>('/cart', { method: 'DELETE' }),
};

// ── Wishlist ──────────────────────────────────────────────────────────────────
export const wishlistApi = {
  get: () => request<WishlistItemDTO[]>('/wishlist'),
  add: (item: AddToWishlistRequest) =>
    request<WishlistItemDTO>('/wishlist', { method: 'POST', body: JSON.stringify(item) }),
  remove: (productId: string) =>
    request<void>(`/wishlist/${productId}`, { method: 'DELETE' }),
  check: (productId: string) =>
    request<{ inWishlist: boolean }>(`/wishlist/${productId}/check`),
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const ordersApi = {
  getAll: (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return request<Order[]>(`/orders${qs}`);
  },
  getMyOrders: () => request<Order[]>('/orders/my-orders'),
  getById: (id: string) => request<Order>(`/orders/${id}`),
  create: (order: Partial<Order>) =>
    request<Order>('/orders', { method: 'POST', body: JSON.stringify(order) }),
  updateStatus: (id: string, status: string) =>
    request<Order>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(status),
    }),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersApi = {
  getById: (id: string) => request<UserDTO>(`/users/${id}`),
  update: (id: string, user: Partial<UserDTO>) =>
    request<UserDTO>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(user) }),
  addAddress: (id: string, address: Address) =>
    request<UserDTO>(`/users/${id}/addresses`, {
      method: 'POST',
      body: JSON.stringify(address),
    }),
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
