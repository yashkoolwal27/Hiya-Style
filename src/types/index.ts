
export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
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
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface WishlistItem extends Product {}

export interface User {
  id: string;
  email: string;
  name: string;
  address?: string;
  isAdmin?: boolean; // Added for admin identification
}

// Added for admin panel mock order display
export interface MockAdminOrder {
  id: string;
  customerName: string; // Simulate different customers
  customerEmail: string;
  date: string;
  total: number;
  items: { name: string; quantity: number }[];
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  shippingAddress?: string;
}
