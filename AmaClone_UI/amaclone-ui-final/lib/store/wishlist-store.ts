import { create } from 'zustand';
import { wishlistApi, type WishlistItemDTO } from '@/lib/api';

export interface WishlistItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  inStock: boolean;
}

interface WishlistStore {
  items: WishlistItem[];
  loading: boolean;
  fetchWishlist: () => Promise<void>;
  addItem: (item: Omit<WishlistItem, 'id' | 'productId'> & { productId?: string }) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

function toWishlistItem(dto: WishlistItemDTO): WishlistItem {
  return {
    id: dto.productId,
    productId: dto.productId,
    name: dto.name,
    price: dto.price,
    originalPrice: dto.originalPrice,
    image: dto.image || '',
    rating: dto.rating || 0,
    inStock: dto.inStock ?? true,
  };
}

export const useWishlistStore = create<WishlistStore>()((set, get) => ({
  items: [],
  loading: false,

  fetchWishlist: async () => {
    try {
      set({ loading: true });
      const items = await wishlistApi.get();
      set({ items: items.map(toWishlistItem), loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addItem: async (item) => {
    try {
      await wishlistApi.add({
        productId: item.productId || item.id,
        name: item.name,
        price: item.price,
        originalPrice: item.originalPrice,
        image: item.image,
        rating: item.rating,
        inStock: item.inStock,
      });
      await get().fetchWishlist();
    } catch (e) {
      console.error('Failed to add to wishlist', e);
    }
  },

  removeItem: async (productId) => {
    try {
      await wishlistApi.remove(productId);
      set((state) => ({
        items: state.items.filter((i) => i.productId !== productId),
      }));
    } catch (e) {
      console.error('Failed to remove from wishlist', e);
    }
  },

  isInWishlist: (productId) =>
    get().items.some((i) => i.productId === productId),

  clearWishlist: () => set({ items: [] }),
}));
