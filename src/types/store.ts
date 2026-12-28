export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "CREATED" | "PAID" | "FAILED" | "REFUNDED";

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  categorySlug: string;
  sectionTag: "best-sellers" | "jumbo-bouquets" | "hair-accessories" | "catalogue";
  image: string;
  images: string[];
  variants: string[];
  specs?: { label: string; value: string }[];
  highlights?: string[];
  stock: number;
  isBestSeller: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
  customNote?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  customNote?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerReview {
  id: string;
  handle: string;
  customerName: string;
  message: string;
  reply: string;
  productImage: string;
  timestamp: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface StoreSettings {
  brandName: string;
  supportEmail: string;
  businessAddress?: string;
  founderTitle: string;
  founderStory: string;
  founderName: string;
  founderImage: string;
  copyrightText: string;
  freeShippingThreshold: number;
}

export interface StoreDatabase {
  categories: Category[];
  products: Product[];
  orders: Order[];
  reviews: CustomerReview[];
  newsletter: NewsletterSubscriber[];
  contacts: ContactMessage[];
  settings: StoreSettings;
}
