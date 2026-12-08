export type UserRole = 'USER' | 'ADMIN';

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  success?: boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role?: UserRole;
  isActive?: boolean;
  avatarUrl?: string;
  image?: string | null;
}

export interface Category {
  id: number;
  name?: string;
  description: string;
  image?: string;
  isActive?: boolean;
}

export interface ProductImage {
  id: number;
  url: string;
  alt: string;
  productId?: number;
}

export interface ProductVariant {
  id: number;
  productId?: number;
  sku: string;
  name: string;
  price: number;
  comparePrice?: number;
  stock: number;
  attributes?: Record<string, string> | string;
}

export interface Review {
  id: number;
  productId: number;
  userId: number;
  rating: number;
  comment: string;
  createdAt?: string;
}

export interface Product {
  id: number;
  name: string;
  brand: string;
  description: string;
  status?: string;
  categoryId?: number;
  category?: Category;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews?: Review[];
}

export interface CartItem {
  id: number;
  cartId: number;
  variantId: number;
  quantity: number;
  variant: ProductVariant & {
    product: {
      id: number;
      name: string;
      description: string;
      brand: string;
      images: ProductImage[];
      category?: Category;
    };
  };
}

export interface CartResponse {
  id: number;
  userId: number;
  items: CartItem[];
}

export interface WishlistItem {
  id: number;
  wishlistId: number;
  productId: number;
  product: Product;
}

export interface WishlistResponse {
  id: number;
  userId: number;
  items: WishlistItem[];
}

export interface Address {
  id: number;
  userId?: number;
  fullName: string;
  mobile: string;
  addressLine: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  isDefault?: boolean;
}

export type DiscountType = 'PERCENTAGE' | 'FIXED';

export interface Coupon {
  id: number;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount?: number | null;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  usedCount?: number;
  expiresAt: string;
  isActive?: boolean;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId?: number;
  variantId?: number;
  sku: string;
  variantName: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Shipment {
  id: number;
  orderId: number;
  courierName: string;
  trackingNumber: string;
  estimatedDelivery: string;
  deliveredAt?: string | null;
  shippedAt?: string | null;
  status: string;
}

export interface Payment {
  id: number;
  orderId?: number;
  paymentGateway: string;
  transactionId: string;
  paidAt: string;
  amount: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | string;
  method: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  shippingName: string;
  shippingMobile: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  subtotal: number;
  tax: number;
  shippingCharge: number;
  discount: number;
  totalAmount: number;
  status: string;
  createdAt?: string;
  items: OrderItem[];
  shipment?: Shipment | null;
  payments?: Payment[];
}

export interface DashboardStats {
  newUsers: number;
  totalUsers: number;
  newOrders: number;
  totalOrders: number;
  totalProducts: number;
  orders: Order[];
  revenue: Array<{ totalRevenue: number | string }>;
  bestSellingProducts: Array<{
    productId: number;
    _sum: { quantity: number | null };
  }>;
}
