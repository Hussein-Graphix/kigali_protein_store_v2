import React, { createContext, useContext, useMemo, useState } from 'react';
import { products as catalogProducts, type Product } from '../data/products';

type ProductUpdate = Pick<Product, 'price' | 'inStock' | 'stockQuantity' | 'availableOnRequest'>;

interface ProductContextValue {
  products: Product[];
  updateProduct: (productId: string, update: ProductUpdate) => void;
}

const PRODUCTS_KEY = 'kps-product-updates';
const ProductContext = createContext<ProductContextValue | null>(null);

const readUpdates = (): Record<string, ProductUpdate> => {
  const saved = localStorage.getItem(PRODUCTS_KEY);
  return saved ? JSON.parse(saved) : {};
};

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [updates, setUpdates] = useState<Record<string, ProductUpdate>>(readUpdates);
  const products = useMemo(() => catalogProducts.map((product) => {
    const update = updates[product.id];
    const stockQuantity = update?.stockQuantity;
    const availableOnRequest = update?.availableOnRequest ?? product.availableOnRequest;
    return {
      ...product,
      ...update,
      availableOnRequest,
      inStock: availableOnRequest || (stockQuantity === undefined ? (update?.inStock ?? product.inStock) : stockQuantity > 0),
    };
  }), [updates]);

  const updateProduct = (productId: string, update: ProductUpdate) => {
    const nextUpdates = { ...updates, [productId]: update };
    setUpdates(nextUpdates);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(nextUpdates));
  };

  return <ProductContext.Provider value={{ products, updateProduct }}>{children}</ProductContext.Provider>;
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within a ProductProvider');
  return context;
}
