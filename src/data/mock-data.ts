
import type { Product, MockAdminOrder } from '@/types';

// Categories are now fetched from Firestore. This array is no longer used.
export const categories: string[] = [];

// These are now empty as data is loaded from Firestore in their respective contexts.
export const mockProducts: Product[] = [];
export const allMockAdminOrders: MockAdminOrder[] = [];
