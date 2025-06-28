
import type { Product, MockAdminOrder } from '@/types';

// Categories are now the only static mock data. Products and Orders are fetched from Firestore.
export const categories: string[] = ["One Piece Dress", "Co-ord Sets", "Hair Accessories", "Ear Rings"];

// These are now empty as data is loaded from Firestore in their respective contexts.
export const mockProducts: Product[] = [];
export const allMockAdminOrders: MockAdminOrder[] = [];
