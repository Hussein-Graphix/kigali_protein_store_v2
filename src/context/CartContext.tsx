import React, { createContext, useContext, useReducer } from 'react';
import type { Product } from '../data/products';
import { useProducts } from './ProductContext';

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
  | { type: 'UPDATE_QUANTITY'; itemId: string; quantity: number; product?: Product }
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
      if (action.product.isDeleted || (!action.product.inStock && !action.product.availableOnRequest)) return state;
      const itemId = getCartItemId(action.product, action.selection);
      const existing = state.items.find((i) => i.id === itemId);
      const stockLimit = action.product.availableOnRequest ? undefined : action.product.stockQuantity;
      const requestedQuantity = Math.max(1, Math.floor(action.quantity));
      const alreadySelected = state.items
        .filter((item) => item.product.id === action.product.id)
        .reduce((sum, item) => sum + item.quantity, 0);
      const allowedQuantity = stockLimit === undefined
        ? requestedQuantity
        : Math.min(requestedQuantity, stockLimit - alreadySelected);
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
        items: state.items.flatMap((item) => {
          if (item.id !== action.itemId) return [item];
          const product = action.product || item.product;
          if (product.isDeleted || (!product.inStock && !product.availableOnRequest)) return [];
          const stockLimit = product.availableOnRequest ? undefined : product.stockQuantity;
          const otherSelected = state.items
            .filter((other) => other.id !== item.id && other.product.id === product.id)
            .reduce((sum, other) => sum + other.quantity, 0);
          const quantity = stockLimit === undefined
            ? action.quantity
            : Math.min(action.quantity, stockLimit - otherSelected);
          return quantity > 0 ? [{ ...item, product, quantity }] : [];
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
  const { products } = useProducts();

  const addItem = (product: Product, selection: ProductSelection = {}, quantity = 1) => {
    const latestProduct = products.find((item) => item.id === product.id);
    if (!latestProduct || latestProduct.isDeleted) return;
    const selectedVariant = latestProduct.sizeVariants?.find((variant) => variant.weight === selection.size);
    dispatch({
      type: 'ADD_ITEM',
      product: selectedVariant
        ? { ...latestProduct, price: selectedVariant.price, weight: selectedVariant.weight }
        : latestProduct,
      selection,
      quantity,
    });
  };
  const removeItem = (itemId: string) => dispatch({ type: 'REMOVE_ITEM', itemId });
  const updateQuantity = (itemId: string, quantity: number) => {
    const cartItem = state.items.find((item) => item.id === itemId);
    if (!cartItem) return;
    const latestProduct = products.find((item) => item.id === cartItem.product.id);
    dispatch({
      type: 'UPDATE_QUANTITY',
      itemId,
      quantity,
      product: latestProduct
        ? { ...latestProduct, price: cartItem.product.price, weight: cartItem.product.weight }
        : cartItem.product,
    });
  };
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
