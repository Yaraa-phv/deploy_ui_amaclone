import { create } from 'zustand';
import { cartApi, type CartItemDTO } from '@/lib/api';

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  inStock: boolean;
}

interface CartStore {
  items: CartItem[];
  loading: boolean;
  setItems: (items: CartItemDTO[]) => void;
  fetchCart: () => Promise<void>;
  addItem: (item: Omit<CartItem, 'id' | 'productId'> & { productId?: string }) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

function toCartItem(dto: CartItemDTO): CartItem {
  return {
    id: dto.productId,
    productId: dto.productId,
    name: dto.name,
    price: dto.price,
    image: dto.image || '',
    quantity: dto.quantity,
    inStock: dto.inStock ?? true,
  };
}

export const useCartStore = create<CartStore>()((set, get) => ({
  items: [],
  loading: false,

  setItems: (dtos) => set({ items: dtos.map(toCartItem) }),

  fetchCart: async () => {
    try {
      set({ loading: true });
      const items = await cartApi.get();
      set({ items: items.map(toCartItem), loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addItem: async (item) => {
    try {
      await cartApi.add({
        productId: item.productId || item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        inStock: item.inStock,
        quantity: 1,
      });
      await get().fetchCart();
    } catch (e) {
      console.error('Failed to add to cart', e);
    }
  },

  removeItem: async (productId) => {
    try {
      await cartApi.remove(productId);
      set((state) => ({
        items: state.items.filter((i) => i.productId !== productId),
      }));
    } catch (e) {
      console.error('Failed to remove from cart', e);
    }
  },

  updateQuantity: async (productId, quantity) => {
    try {
      if (quantity <= 0) {
        await get().removeItem(productId);
        return;
      }
      await cartApi.update(productId, quantity);
      set((state) => ({
        items: state.items.map((i) =>
          i.productId === productId ? { ...i, quantity } : i
        ),
      }));
    } catch (e) {
      console.error('Failed to update quantity', e);
    }
  },

  clearCart: async () => {
    try {
      await cartApi.clear();
      set({ items: [] });
    } catch (e) {
      console.error('Failed to clear cart', e);
    }
  },

  getTotalItems: () =>
    get().items.reduce((total, item) => total + item.quantity, 0),

  getTotalPrice: () =>
    get().items.reduce((total, item) => total + item.price * item.quantity, 0),
}));
