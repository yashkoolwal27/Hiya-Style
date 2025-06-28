
import type { Product, MockAdminOrder } from '@/types';

// Categories are now the only static mock data. Products and Orders are fetched from Firestore.
export const categories: string[] = ["Dresses", "Tops", "Bottoms", "Outerwear", "Accessories", "Western wear"];

// These are now empty as data is loaded from Firestore in their respective contexts.
export const mockProducts: Product[] = [];
export const allMockAdminOrders: MockAdminOrder[] = [];
