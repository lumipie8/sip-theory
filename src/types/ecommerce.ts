export type DrinkSize = "Regular" | "Large";
export type IceLevel = "Normal Ice" | "Less Ice" | "No Ice";
export type SugarLevel = "100%" | "75%" | "50%";

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "BREWING"
  | "COMPLETED"
  | "CANCELLED";

export type ProductCategory =
  | "Signature Tea"
  | "Artisan Coffee"
  | "Fruit Infusion";

export interface FlavorTheme {
  isLightSurface: boolean;
  watermarkText: string;
  liquidColor: string;
  accentColor: string;
  shaderA: string;
  shaderB: string;
  shaderC: string;
}

export type ProductTheme = FlavorTheme;

export interface Product {
  id: string;
  indexNumber: string;
  name: string;
  image: string;
  category: ProductCategory;
  tagline: string;
  description: string;
  ingredients: string[];
  basePrice: number;
  largeUpcharge: number;
  stock: number;
  theme: ProductTheme;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  size: DrinkSize;
  ice: IceLevel;
  sugar: SugarLevel;
  quantity: number;
  unitPrice: number;
}

export interface AddToCartInput {
  product: Product;
  size: DrinkSize;
  ice: IceLevel;
  sugar: SugarLevel;
  quantity: number;
}

export type OrderType = "Takeaway" | "Dine-In" | "Delivery";
export type PaymentMethod = "QRIS" | "Virtual Account" | "Tunai Kasir";

export interface Order {
  invoiceNumber: string;
  customerName: string;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  createdAt: string;
}

export interface CheckoutInput {
  customerName: string;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
}

export interface ActionResult {
  ok: boolean;
  message?: string;
}
