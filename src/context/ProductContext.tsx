import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products as catalogProducts, type Product } from '../data/products';
import { supabase } from '../lib/supabase';

type ProductUpdate = Partial<Pick<
  Product,
  'name' | 'price' | 'inStock' | 'availableOnRequest' | 'image' | 'weight' | 'isDeleted'
>> & {
  stockQuantity?: number | null;
  sizeVariants?: Product['sizeVariants'] | null;
  flavors?: Product['flavors'] | null;
};

interface ProductOverrideRow {
  id: string;
  product_name: string;
  product_weight: string;
  price: number;
  in_stock: boolean;
  stock_quantity: number | null;
  available_on_request: boolean;
  size_variants: Product['sizeVariants'] | null;
  flavors: Product['flavors'] | null;
  is_deleted: boolean;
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
  name: row.product_name || undefined,
  weight: row.product_weight || undefined,
  price: Number(row.price),
  inStock: row.in_stock,
  stockQuantity: row.stock_quantity ?? undefined,
  availableOnRequest: row.available_on_request,
  sizeVariants: row.size_variants ?? undefined,
  flavors: row.flavors ?? undefined,
  isDeleted: row.is_deleted,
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
      name: update?.name ?? product.name,
      shortName: update?.name ?? product.shortName,
      image: update?.image ?? product.image,
      weight: update?.weight ?? product.weight,
      stockQuantity: stockQuantity ?? undefined,
      sizeVariants: update?.sizeVariants ?? product.sizeVariants,
      flavors: update?.flavors ?? product.flavors,
      isDeleted: update?.isDeleted ?? false,
      availableOnRequest,
      inStock: availableOnRequest || (
        stockQuantity == null
          ? (update?.inStock ?? product.inStock)
          : stockQuantity > 0
      ),
    };
  }), [updates]);

  const updateProduct = async (productId: string, update: ProductUpdate) => {
    if (!supabase) {
      throw new Error('Global product management is unavailable until Supabase is configured.');
    }

    const updatedAt = new Date().toISOString();
    const payload: {
      updated_at: string;
      product_name?: string;
      product_weight?: string;
      price?: number;
      in_stock?: boolean;
      stock_quantity?: number | null;
      available_on_request?: boolean;
      size_variants?: Product['sizeVariants'] | null;
      flavors?: Product['flavors'] | null;
      is_deleted?: boolean;
      image_url?: string | null;
    } = { updated_at: updatedAt };
    if ('name' in update) payload.product_name = update.name || '';
    if ('weight' in update) payload.product_weight = String(update.weight ?? '');
    if ('price' in update) payload.price = update.price;
    if ('inStock' in update) payload.in_stock = update.inStock;
    if ('stockQuantity' in update) payload.stock_quantity = update.stockQuantity ?? null;
    if ('availableOnRequest' in update) payload.available_on_request = update.availableOnRequest;
    if ('sizeVariants' in update) payload.size_variants = update.sizeVariants ?? null;
    if ('flavors' in update) payload.flavors = update.flavors ?? null;
    if ('isDeleted' in update) payload.is_deleted = update.isDeleted;
    if ('image' in update) payload.image_url = update.image ?? null;

    const { data, error } = await supabase
      .from('product_overrides')
      .update(payload)
      .eq('id', productId)
      .select('id')
      .maybeSingle();
    if (error) throw new Error(`Could not save product update: ${error.message}`);
    if (!data) throw new Error('The product was not found or you do not have permission to update it.');

    setUpdates((current) => ({ ...current, [productId]: { ...current[productId], ...update } }));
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
