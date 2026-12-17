import React, { createContext, useContext, useReducer } from 'react';
import type { Product } from '../data/products';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selection: ProductSelection;
}

export interface ProductSelection {
  flavor?: string;
  size?: string;
}

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: 'ADD_ITEM'; product: Product; selection: ProductSelection; quantity: number }
  | { type: 'REMOVE_ITEM'; itemId: string }
  | { type: 'UPDATE_QUANTITY'; itemId: string; quantity: number }
  | { type: 'CLEAR_CART' };

interface CartContextValue {
  items: CartItem[];
  addItem: (product: Product, selection?: ProductSelection, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const getCartItemId = (product: Product, selection: ProductSelection) =>
  JSON.stringify([product.id, selection.flavor || '', selection.size || '']);

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const itemId = getCartItemId(action.product, action.selection);
      const existing = state.items.find((i) => i.id === itemId);
      const stockLimit = action.product.availableOnRequest ? undefined : action.product.stockQuantity;
      const requestedQuantity = Math.max(1, Math.floor(action.quantity));
      const allowedQuantity = stockLimit === undefined
        ? requestedQuantity
        : Math.min(requestedQuantity, stockLimit - (existing?.quantity || 0));
      if (allowedQuantity <= 0) return state;
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === itemId ? { ...i, quantity: i.quantity + allowedQuantity } : i
          ),
        };
      }
      return {
        items: [...state.items, { id: itemId, product: action.product, quantity: allowedQuantity, selection: action.selection }],
      };
    }
    case 'REMOVE_ITEM':
      return { items: state.items.filter((i) => i.id !== action.itemId) };
    case 'UPDATE_QUANTITY':
      if (action.quantity <= 0) {
        return { items: state.items.filter((i) => i.id !== action.itemId) };
      }
      return {
        items: state.items.map((i) => {
          if (i.id !== action.itemId) return i;
          const stockLimit = i.product.availableOnRequest ? undefined : i.product.stockQuantity;
          const quantity = stockLimit === undefined ? action.quantity : Math.min(action.quantity, stockLimit);
          return { ...i, quantity };
        }),
      };
    case 'CLEAR_CART':
      return { items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const addItem = (product: Product, selection: ProductSelection = {}, quantity = 1) =>
    dispatch({ type: 'ADD_ITEM', product, selection, quantity });
  const removeItem = (itemId: string) => dispatch({ type: 'REMOVE_ITEM', itemId });
  const updateQuantity = (itemId: string, quantity: number) =>
    dispatch({ type: 'UPDATE_QUANTITY', itemId, quantity });
  const clearCart = () => dispatch({ type: 'CLEAR_CART' });

  const totalItems = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = state.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items: state.items, addItem, removeItem, updateQuantity, clearCart, totalItems, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
