"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEMO_STORE,
  seedOrders,
  seedProducts,
  type DemoOrder,
  type OrderStatus,
  type PaymentMethod,
  type Product,
} from "@/data/giftShop";

/**
 * Front-end-only state for the gift shop demo.
 *
 * - Catalog edits made in the demo dashboard are kept in sessionStorage so the
 *   storefront reflects them while the tab is open; "reset" restores the seed.
 * - The cart (product ids + quantities only) is kept in localStorage.
 * - Orders live in memory only and record nothing the visitor typed (only the
 *   governorate picked from a fixed list and the payment option), so checkout
 *   input is never stored or sent anywhere.
 */

const PRODUCTS_KEY = "farha-demo-products";
const CART_KEY = "farha-demo-cart";
const MAX_QTY = 10;

export type CartLine = { productId: string; qty: number };
export type CartItem = { product: Product; qty: number; lineTotal: number };

export type CheckoutInput = {
  governorate: string;
  payment: PaymentMethod;
};

type Toast = { id: number; message: string };

type GiftShopContextValue = {
  products: Product[];
  getProduct: (id: string) => Product | undefined;
  cartItems: CartItem[];
  cartCount: number;
  subtotal: number;
  delivery: number;
  total: number;
  maxQtyFor: (product: Product) => number;
  addToCart: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  placeOrder: (input: CheckoutInput) => DemoOrder;
  lastOrder: DemoOrder | null;
  orders: DemoOrder[];
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  addProduct: (product: Omit<Product, "id">) => void;
  deleteProduct: (productId: string) => void;
  resetDemo: () => void;
  catalogEdited: boolean;
  toast: Toast | null;
  showToast: (message: string) => void;
};

const GiftShopContext = createContext<GiftShopContextValue | null>(null);

const readJSON = <T,>(storage: "local" | "session", key: string): T | null => {
  try {
    const store = storage === "local" ? window.localStorage : window.sessionStorage;
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const writeJSON = (storage: "local" | "session", key: string, value: unknown) => {
  try {
    const store = storage === "local" ? window.localStorage : window.sessionStorage;
    if (value === null) store.removeItem(key);
    else store.setItem(key, JSON.stringify(value));
  } catch {}
};

export function GiftShopProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [catalogEdited, setCatalogEdited] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orders, setOrders] = useState<DemoOrder[]>(seedOrders);
  const [lastOrder, setLastOrder] = useState<DemoOrder | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Restore persisted demo state after mount. Reading browser storage during
  // render would make the server and client markup differ, so this effect is
  // the intended place for these one-time setState calls.
  useEffect(() => {
    const savedProducts = readJSON<Product[]>("session", PRODUCTS_KEY);
    if (Array.isArray(savedProducts)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from sessionStorage
      setProducts(savedProducts);
      setCatalogEdited(true);
    }
    const savedCart = readJSON<CartLine[]>("local", CART_KEY);
    if (Array.isArray(savedCart)) {
      setCart(
        savedCart.filter(
          (l) => typeof l?.productId === "string" && Number.isInteger(l?.qty) && l.qty > 0,
        ),
      );
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeJSON("local", CART_KEY, cart);
  }, [cart, hydrated]);

  const commitProducts = useCallback((updater: (prev: Product[]) => Product[]) => {
    setProducts((prev) => {
      const next = updater(prev);
      writeJSON("session", PRODUCTS_KEY, next);
      return next;
    });
    setCatalogEdited(true);
  }, []);

  const getProduct = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products],
  );

  const maxQtyFor = useCallback(
    (product: Product) =>
      product.availability === "out" ? 0 : Math.max(0, Math.min(MAX_QTY, product.stock)),
    [],
  );

  const showToast = useCallback((message: string) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const addToCart = useCallback(
    (productId: string, qty = 1) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      const max = maxQtyFor(product);
      if (max === 0) return;
      setCart((prev) => {
        const existing = prev.find((l) => l.productId === productId);
        if (existing) {
          return prev.map((l) =>
            l.productId === productId ? { ...l, qty: Math.min(max, l.qty + qty) } : l,
          );
        }
        return [...prev, { productId, qty: Math.min(max, qty) }];
      });
      showToast(`اتضاف «${product.name}» للسلة`);
    },
    [products, maxQtyFor, showToast],
  );

  const setQty = useCallback(
    (productId: string, qty: number) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      const clamped = Math.max(1, Math.min(maxQtyFor(product) || 1, Math.floor(qty)));
      setCart((prev) => prev.map((l) => (l.productId === productId ? { ...l, qty: clamped } : l)));
    },
    [products, maxQtyFor],
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((l) => l.productId !== productId));
  }, []);

  // Lines whose product was deleted (or sold out) in the dashboard drop out.
  const cartItems = useMemo<CartItem[]>(
    () =>
      cart.flatMap((line) => {
        const product = products.find((p) => p.id === line.productId);
        if (!product || product.availability === "out") return [];
        return [{ product, qty: line.qty, lineTotal: product.price * line.qty }];
      }),
    [cart, products],
  );

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const subtotal = cartItems.reduce((s, i) => s + i.lineTotal, 0);
  const delivery = cartItems.length ? DEMO_STORE.deliveryFee : 0;
  const total = subtotal + delivery;

  const placeOrder = useCallback(
    ({ governorate, payment }: CheckoutInput) => {
      const nextNumber =
        1049 + orders.filter((o) => !seedOrders.some((s) => s.id === o.id)).length;
      const newOrder: DemoOrder = {
        id: `D-${nextNumber}`,
        // A fixed label: names typed at checkout are never kept.
        customer: "طلبك التجريبي",
        phone: "مخفي في النموذج",
        governorate,
        items: cartItems.map(({ product, qty }) => ({
          productId: product.id,
          name: product.name,
          price: product.price,
          qty,
        })),
        subtotal,
        delivery,
        total,
        payment,
        status: "new",
        placedAt: "دلوقتي",
      };
      setOrders((prev) => [newOrder, ...prev]);
      setLastOrder(newOrder);
      setCart([]);
      return newOrder;
    },
    [orders, cartItems, subtotal, delivery, total],
  );

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  }, []);

  const updateProduct = useCallback(
    (productId: string, patch: Partial<Product>) => {
      commitProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...patch } : p)));
    },
    [commitProducts],
  );

  const addProduct = useCallback(
    (product: Omit<Product, "id">) => {
      commitProducts((prev) => [{ ...product, id: `custom-${Date.now()}` }, ...prev]);
    },
    [commitProducts],
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      commitProducts((prev) => prev.filter((p) => p.id !== productId));
    },
    [commitProducts],
  );

  const resetDemo = useCallback(() => {
    writeJSON("session", PRODUCTS_KEY, null);
    setProducts(seedProducts);
    setCatalogEdited(false);
    setOrders(seedOrders);
    setLastOrder(null);
  }, []);

  const value: GiftShopContextValue = {
    products,
    getProduct,
    cartItems,
    cartCount,
    subtotal,
    delivery,
    total,
    maxQtyFor,
    addToCart,
    setQty,
    removeFromCart,
    placeOrder,
    lastOrder,
    orders,
    updateOrderStatus,
    updateProduct,
    addProduct,
    deleteProduct,
    resetDemo,
    catalogEdited,
    toast,
    showToast,
  };

  return <GiftShopContext.Provider value={value}>{children}</GiftShopContext.Provider>;
}

export function useGiftShop() {
  const ctx = useContext(GiftShopContext);
  if (!ctx) throw new Error("useGiftShop must be used within GiftShopProvider");
  return ctx;
}
