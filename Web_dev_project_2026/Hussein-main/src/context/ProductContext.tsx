import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products as catalogProducts, type Product } from '../data/products';
import { supabase } from '../lib/supabase';

type ProductUpdate = Pick<Product, 'price' | 'inStock' | 'stockQuantity' | 'availableOnRequest' | 'sizeVariants'>
  & Partial<Pick<Product, 'image'>>;

interface ProductOverrideRow {
  id: string;
  price: number;
  in_stock: boolean;
  stock_quantity: number | null;
  available_on_request: boolean;
  size_variants: Product['sizeVariants'] | null;
  image_url: string | null;
}

interface ProductContextValue {
  products: Product[];
  loading: boolean;
  error: string | null;
  updateProduct: (productId: string, update: ProductUpdate) => Promise<void>;
}

const ProductContext = createContext<ProductContextValue | null>(null);

const toProductUpdate = (row: ProductOverrideRow): ProductUpdate => ({
  price: Number(row.price),
  inStock: row.in_stock,
  stockQuantity: row.stock_quantity ?? undefined,
  availableOnRequest: row.available_on_request,
  sizeVariants: row.size_variants ?? undefined,
  image: row.image_url ?? undefined,
});

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'An unexpected product data error occurred.';

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [updates, setUpdates] = useState<Record<string, ProductUpdate>>({});
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;
    const loadOverrides = async () => {
      const { data, error } = await client.from('product_overrides').select('*');
      if (error) throw new Error(`Could not load shared product updates: ${error.message}`);

      const nextUpdates = Object.fromEntries(
        (data as ProductOverrideRow[]).map((row) => [row.id, toProductUpdate(row)])
      );
      if (active) {
        setUpdates(nextUpdates);
        setErrorMessage(null);
      }
    };

    void loadOverrides()
      .catch((error: unknown) => {
        if (active) setErrorMessage(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const channel = client
      .channel('shared-product-overrides')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_overrides' }, (payload) => {
        if (!active) return;
        if (payload.eventType === 'DELETE') {
          setUpdates((current) => {
            const next = { ...current };
            delete next[String(payload.old.id)];
            return next;
          });
          return;
        }

        const row = payload.new as ProductOverrideRow;
        setUpdates((current) => ({ ...current, [row.id]: toProductUpdate(row) }));
      })
      .subscribe((status) => {
        if (active && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
          setErrorMessage(`Live product updates are unavailable (${status}).`);
        }
      });

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, []);

  const products = useMemo(() => catalogProducts.map((product) => {
    const update = updates[product.id];
    const stockQuantity = update?.stockQuantity;
    const availableOnRequest = update?.availableOnRequest ?? product.availableOnRequest;
    return {
      ...product,
      ...update,
      image: update?.image ?? product.image,
      sizeVariants: update?.sizeVariants ?? product.sizeVariants,
      availableOnRequest,
      inStock: availableOnRequest || (
        stockQuantity === undefined
          ? (update?.inStock ?? product.inStock)
          : stockQuantity > 0
      ),
    };
  }), [updates]);

  const updateProduct = async (productId: string, update: ProductUpdate) => {
    if (!supabase) {
      throw new Error('Global product management is unavailable until Supabase is configured.');
    }
    const catalogProduct = catalogProducts.find((product) => product.id === productId);
    if (!catalogProduct) throw new Error('That product is not in the store catalogue.');

    const image = update.image
      ?? updates[productId]?.image
      ?? catalogProduct.image;
    const savedUpdate = { ...update, image };
    const { error } = await supabase.from('product_overrides').upsert({
      id: productId,
      product_name: catalogProduct.name.trim(),
      product_weight: String(catalogProduct.weight),
      price: update.price,
      in_stock: update.inStock,
      stock_quantity: update.stockQuantity ?? null,
      available_on_request: update.availableOnRequest ?? false,
      size_variants: update.sizeVariants ?? null,
      image_url: image ?? null,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(`Could not save product update: ${error.message}`);

    setUpdates((current) => ({ ...current, [productId]: savedUpdate }));
    setErrorMessage(null);
  };

  return (
    <ProductContext.Provider value={{ products, loading, error: errorMessage, updateProduct }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within a ProductProvider');
  return context;
}
