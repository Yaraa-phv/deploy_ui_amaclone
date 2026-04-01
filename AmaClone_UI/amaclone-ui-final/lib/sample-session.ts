import type { CartItemDTO, Order, Product, Review, UserDTO, WishlistItemDTO } from '@/lib/api';

/** Prefix for JWT substitute when using bundled demo auth (API unavailable). */
export const SAMPLE_TOKEN_PREFIX = 'demo-local-token:';

export function isSampleSessionToken(token: string | null | undefined): boolean {
  return !!token && token.startsWith(SAMPLE_TOKEN_PREFIX);
}

const CART_KEY = 'amaclone-demo-cart';
const WISHLIST_KEY = 'amaclone-demo-wishlist';
const EXTRA_ORDERS_KEY = 'amaclone-demo-orders';
const EXTRA_REVIEWS_KEY = 'amaclone-demo-reviews';
const SELLER_PRODUCTS_KEY = 'amaclone-demo-seller-products';
const SELLER_DELETED_SEED_KEY = 'amaclone-demo-seller-deleted-ids';
const EXTRA_USERS_KEY = 'amaclone-demo-users-by-id';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadDemoCart(): CartItemDTO[] {
  return readJson<CartItemDTO[]>(CART_KEY, []);
}

export function saveDemoCart(items: CartItemDTO[]) {
  writeJson(CART_KEY, items);
}

export function loadDemoWishlist(): WishlistItemDTO[] {
  return readJson<WishlistItemDTO[]>(WISHLIST_KEY, []);
}

export function saveDemoWishlist(items: WishlistItemDTO[]) {
  writeJson(WISHLIST_KEY, items);
}

export function loadDemoExtraOrders(): Order[] {
  return readJson<Order[]>(EXTRA_ORDERS_KEY, []);
}

export function saveDemoExtraOrders(orders: Order[]) {
  writeJson(EXTRA_ORDERS_KEY, orders);
}

export function appendDemoOrder(order: Order) {
  const next = [order, ...loadDemoExtraOrders()];
  saveDemoExtraOrders(next);
}

type ReviewsExtra = Record<string, Review[]>;

export function loadDemoExtraReviews(): ReviewsExtra {
  return readJson<ReviewsExtra>(EXTRA_REVIEWS_KEY, {});
}

export function saveDemoExtraReviews(map: ReviewsExtra) {
  writeJson(EXTRA_REVIEWS_KEY, map);
}

export function appendDemoReview(productId: string, review: Review) {
  const map = loadDemoExtraReviews();
  const list = map[productId] ?? [];
  map[productId] = [review, ...list];
  saveDemoExtraReviews(map);
}

export function loadDemoSellerProducts(): Product[] {
  return readJson<Product[]>(SELLER_PRODUCTS_KEY, []);
}

export function saveDemoSellerProducts(products: Product[]) {
  writeJson(SELLER_PRODUCTS_KEY, products);
}

export function loadDemoDeletedSeedIds(): string[] {
  return readJson<string[]>(SELLER_DELETED_SEED_KEY, []);
}

export function addDemoDeletedSeedId(id: string) {
  const cur = loadDemoDeletedSeedIds();
  if (!cur.includes(id)) writeJson(SELLER_DELETED_SEED_KEY, [...cur, id]);
}

export function loadDemoUsersById(): Record<string, UserDTO> {
  return readJson<Record<string, UserDTO>>(EXTRA_USERS_KEY, {});
}

export function saveDemoUser(user: UserDTO) {
  const map = loadDemoUsersById();
  map[user.id] = user;
  writeJson(EXTRA_USERS_KEY, map);
}
