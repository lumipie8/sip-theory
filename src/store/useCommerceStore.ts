"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  ActionResult,
  AddToCartInput,
  CartItem,
  CheckoutInput,
  Order,
  OrderStatus,
  Product,
} from "@/types/ecommerce";
import { initialProducts } from "@/services/commerceRepository";

interface CommerceStore {
  products: Product[];
  activeProductId: string;
  cart: CartItem[];
  isCartOpen: boolean;
  orders: Order[];
  lastCompletedOrder: Order | null;
  setActiveProduct: (productId: string) => void;
  addToCart: (input: AddToCartInput) => ActionResult;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  setCartOpen: (isOpen: boolean) => void;
  hydrate: () => void;
  checkout: (input: CheckoutInput) => Promise<ActionResult>;
  changeOrderStatus: (invoiceNumber: string, status: OrderStatus) => void;
  exportReportCSV: () => string;
}

function createCartItemId(): string {
  return `cart-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getCartItemKey(
  item: Pick<CartItem, "productId" | "size" | "ice" | "sugar">,
): string {
  return [item.productId, item.size, item.ice, item.sugar].join(":");
}

export const useCommerceStore = create<CommerceStore>()(
  persist(
    (set, get) => ({
      products: initialProducts,
      activeProductId: initialProducts[0].id,
      cart: [],
      isCartOpen: false,
      orders: [],
      lastCompletedOrder: null,

      setActiveProduct: (productId) => {
        if (get().products.some((product) => product.id === productId)) {
          set({ activeProductId: productId });
        }
      },

      addToCart: ({ product, size, ice, sugar, quantity }) => {
        if (!Number.isInteger(quantity) || quantity < 1) {
          return { ok: false, message: "Jumlah pesanan tidak valid." };
        }

        const state = get();
        const currentProduct = state.products.find(
          (item) => item.id === product.id,
        );
        if (!currentProduct) {
          return { ok: false, message: "Produk tidak ditemukan." };
        }

        const inCart = state.cart
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (quantity + inCart > currentProduct.stock) {
          return {
            ok: false,
            message: `Stok tersisa ${Math.max(0, currentProduct.stock - inCart)} cup.`,
          };
        }

        const key = getCartItemKey({ productId: product.id, size, ice, sugar });
        const existingItem = state.cart.find(
          (item) => getCartItemKey(item) === key,
        );
        const unitPrice =
          currentProduct.basePrice +
          (size === "Large" ? currentProduct.largeUpcharge : 0);

        set({
          cart: existingItem
            ? state.cart.map((item) =>
                item.cartItemId === existingItem.cartItemId
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              )
            : [
                ...state.cart,
                {
                  cartItemId: createCartItemId(),
                  productId: currentProduct.id,
                  name: currentProduct.name,
                  size,
                  ice,
                  sugar,
                  quantity,
                  unitPrice,
                },
              ],
          isCartOpen: true,
        });
        return { ok: true };
      },

      updateCartQuantity: (cartItemId, delta) => {
        if (!Number.isInteger(delta) || delta === 0) return;
        const cart = get().cart;
        const item = cart.find((entry) => entry.cartItemId === cartItemId);
        if (!item) return;

        if (delta < 0 && item.quantity + delta < 1) {
          set({ cart: cart.filter((entry) => entry.cartItemId !== cartItemId) });
          return;
        }

        const product = get().products.find(
          (entry) => entry.id === item.productId,
        );
        const totalForProduct = cart
          .filter((entry) => entry.productId === item.productId)
          .reduce((sum, entry) => sum + entry.quantity, 0);
        if (delta > 0 && product && totalForProduct + delta > product.stock) {
          return;
        }

        set({
          cart: cart.map((entry) =>
            entry.cartItemId === cartItemId
              ? { ...entry, quantity: entry.quantity + delta }
              : entry,
          ),
        });
      },

      removeFromCart: (cartItemId) => {
        set({
          cart: get().cart.filter((item) => item.cartItemId !== cartItemId),
        });
      },

      setCartOpen: (isOpen) => set({ isCartOpen: isOpen }),

      hydrate: () => {
        void useCommerceStore.persist.rehydrate();
      },

      checkout: async ({ customerName, orderType, paymentMethod }) => {
        const state = get();
        const normalizedName = customerName.trim();
        if (!normalizedName) {
          return { ok: false, message: "Nama pemesan wajib diisi." };
        }
        if (state.cart.length === 0) {
          return { ok: false, message: "Keranjang belanja masih kosong." };
        }

        const subtotal = state.cart.reduce(
          (sum, item) => sum + item.unitPrice * item.quantity,
          0,
        );
        const tax = Math.round(subtotal * 0.11);
        const order: Order = {
          invoiceNumber: `TRX-${Date.now().toString().slice(-8)}`,
          customerName: normalizedName,
          orderType,
          paymentMethod,
          status: "PENDING_PAYMENT",
          items: state.cart.map((item) => ({ ...item })),
          subtotal,
          tax,
          total: subtotal + tax,
          createdAt: new Date().toISOString(),
        };
        const quantitiesByProduct = new Map<string, number>();
        state.cart.forEach((item) => {
          quantitiesByProduct.set(
            item.productId,
            (quantitiesByProduct.get(item.productId) ?? 0) + item.quantity,
          );
        });

        set({
          orders: [order, ...state.orders],
          lastCompletedOrder: order,
          cart: [],
          products: state.products.map((product) => ({
            ...product,
            stock: Math.max(
              0,
              product.stock - (quantitiesByProduct.get(product.id) ?? 0),
            ),
          })),
          isCartOpen: false,
        });
        return { ok: true };
      },

      changeOrderStatus: (invoiceNumber, status) => {
        set({
          orders: get().orders.map((order) =>
            order.invoiceNumber === invoiceNumber
              ? { ...order, status }
              : order,
          ),
        });
      },

      exportReportCSV: () => {
        const rows = [
          [
            "Invoice",
            "Customer",
            "Order Type",
            "Payment Method",
            "Status",
            "Subtotal",
            "Tax",
            "Total",
            "Created At",
          ],
          ...get().orders.map((order) => [
            order.invoiceNumber,
            order.customerName,
            order.orderType,
            order.paymentMethod,
            order.status,
            String(order.subtotal),
            String(order.tax),
            String(order.total),
            order.createdAt,
          ]),
        ];
        return rows
          .map((row) =>
            row
              .map((value) => `"${value.replaceAll('"', '""')}"`)
              .join(","),
          )
          .join("\r\n");
      },
    }),
    {
      name: "siptheory_products_v2",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        products: state.products,
        activeProductId: state.activeProductId,
        cart: state.cart,
        orders: state.orders,
        lastCompletedOrder: state.lastCompletedOrder,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CommerceStore>;
        const savedProducts = Array.isArray(persisted.products)
          ? persisted.products
          : [];

        return {
          ...currentState,
          ...persisted,
          products: initialProducts.map((product) => {
            const savedProduct = savedProducts.find(
              (saved) => saved.id === product.id,
            );
            return {
              ...product,
              stock: savedProduct?.stock ?? product.stock,
            };
          }),
        };
      },
    },
  ),
);
