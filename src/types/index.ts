
export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id:string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  sizes: string[];
  colors: string[];
  reviews: Review[];
  stock: number;
  mockSalesCount?: number;
  gender?: 'Men' | 'Woman' | 'Unisex' | null;
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface WishlistItem extends Product {}

export interface User {
  id: string; // Firebase UID
  email: string;
  name: string;
  address?: string;
  isAdmin?: boolean;
  photoURL?: string | null;
  emailVerified?: boolean; // Added for email verification status
}

export interface MockAdminOrder {
  id: string;
  customerId: string; // Firebase UID of the customer
  customerName: string;
  customerEmail: string;
  date: string; // ISO String format
  total: number;
  items: { name: string; quantity: number }[];
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  shippingAddress?: string;
}

export interface Category {
  id: string;
  name: string;
}
