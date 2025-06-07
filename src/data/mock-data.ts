
import type { Product, MockAdminOrder } from '@/types';

export const categories: string[] = ["Dresses", "Tops", "Bottoms", "Outerwear", "Accessories"];

export const mockProducts: Product[] = [
  {
    id: "1",
    name: "Elegant Floral Maxi Dress",
    description: "A beautiful floral maxi dress perfect for summer occasions. Made with lightweight, breathable fabric.",
    price: 79.99,
    images: ["https://placehold.co/600x800.png?text=Floral+Dress+1", "https://placehold.co/600x800.png?text=Floral+Dress+2", "https://placehold.co/600x800.png?text=Floral+Dress+3"],
    category: "Dresses",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Red Floral", "Blue Floral", "Yellow Floral"],
    reviews: [
      { id: "r1", userId: "u1", userName: "Alice", rating: 5, comment: "Absolutely stunning dress!", date: "2023-05-10" },
      { id: "r2", userId: "u2", userName: "Bob", rating: 4, comment: "Great fit and lovely pattern.", date: "2023-05-12" },
    ],
    stock: 25,
    mockSalesCount: 150,
  },
  {
    id: "2",
    name: "Casual Striped Tee",
    description: "A comfortable and stylish striped t-shirt for everyday wear. Made from 100% organic cotton.",
    price: 24.99,
    images: ["https://placehold.co/600x800.png?text=Striped+Tee+1", "https://placehold.co/600x800.png?text=Striped+Tee+2"],
    category: "Tops",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Navy/White", "Red/White", "Black/White"],
    reviews: [
      { id: "r3", userId: "u3", userName: "Charlie", rating: 5, comment: "Super soft and fits perfectly.", date: "2023-06-01" },
    ],
    stock: 50,
    mockSalesCount: 275,
  },
  {
    id: "3",
    name: "High-Waisted Denim Jeans",
    description: "Classic high-waisted denim jeans with a modern slim fit. Versatile for any outfit.",
    price: 59.99,
    images: ["https://placehold.co/600x800.png?text=Denim+Jeans+1", "https://placehold.co/600x800.png?text=Denim+Jeans+2"],
    category: "Bottoms",
    sizes: ["26", "28", "30", "32", "34"],
    colors: ["Classic Blue", "Black", "Washed Grey"],
    reviews: [
      { id: "r4", userId: "u1", userName: "Alice", rating: 4, comment: "Good quality denim, a bit tight.", date: "2023-05-20" },
      { id: "r5", userId: "u4", userName: "Diana", rating: 5, comment: "My new favorite jeans!", date: "2023-05-25" },
    ],
    stock: 30,
    mockSalesCount: 180,
  },
  {
    id: "4",
    name: "Lightweight Bomber Jacket",
    description: "A stylish and lightweight bomber jacket, perfect for transitional weather. Water-resistant material.",
    price: 89.99,
    images: ["https://placehold.co/600x800.png?text=Bomber+Jacket+1", "https://placehold.co/600x800.png?text=Bomber+Jacket+2"],
    category: "Outerwear",
    sizes: ["S", "M", "L"],
    colors: ["Olive Green", "Black", "Navy Blue"],
    reviews: [],
    stock: 15,
    mockSalesCount: 95,
  },
  {
    id: "5",
    name: "Silk Scarf Print",
    description: "Elegant silk scarf with a unique artistic print. Can be styled in multiple ways.",
    price: 34.99,
    images: ["https://placehold.co/600x600.png?text=Silk+Scarf+1", "https://placehold.co/600x600.png?text=Silk+Scarf+2"],
    category: "Accessories",
    sizes: ["One Size"],
    colors: ["Abstract Multi", "Geometric Blue", "Floral Pink"],
    reviews: [
      { id: "r6", userId: "u2", userName: "Bob", rating: 5, comment: "Beautiful scarf, very soft.", date: "2023-06-05" },
    ],
    stock: 40,
    mockSalesCount: 310,
  },
   {
    id: "6",
    name: "Bohemian Rhapsody Blouse",
    description: "Flowy bohemian blouse with intricate embroidery. Perfect for a festival or a casual day out.",
    price: 45.50,
    images: ["https://placehold.co/600x800.png?text=Boho+Blouse+1", "https://placehold.co/600x800.png?text=Boho+Blouse+2"],
    category: "Tops",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Ivory", "Terracotta", "Dusty Blue"],
    reviews: [
        { id: "r7", userId: "u5", userName: "Eve", rating: 5, comment: "Love the embroidery details!", date: "2023-07-01" }
    ],
    stock: 22,
    mockSalesCount: 120,
  },
  {
    id: "7",
    name: "Tailored City Shorts",
    description: "Chic tailored shorts for a smart-casual look. Features a comfortable waistband and side pockets.",
    price: 39.99,
    images: ["https://placehold.co/600x800.png?text=Tailored+Shorts+1"],
    category: "Bottoms",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Beige", "Black", "White"],
    reviews: [
        { id: "r8", userId: "u6", userName: "Frank", rating: 4, comment: "Very comfortable and stylish.", date: "2023-07-05" }
    ],
    stock: 35,
    mockSalesCount: 215,
  },
  {
    id: "8",
    name: "Leather Crossbody Bag",
    description: "A minimalist leather crossbody bag with adjustable strap. Ideal for carrying essentials.",
    price: 120.00,
    images: ["https://placehold.co/600x600.png?text=Crossbody+Bag+1", "https://placehold.co/600x600.png?text=Crossbody+Bag+2"],
    category: "Accessories",
    sizes: ["One Size"],
    colors: ["Tan", "Black", "Burgundy"],
    reviews: [
        { id: "r9", userId: "u1", userName: "Alice", rating: 5, comment: "Perfect size and amazing quality.", date: "2023-07-10" }
    ],
    stock: 18,
    mockSalesCount: 70,
  }
];

export const allMockAdminOrders: MockAdminOrder[] = [
  {
    id: 'ORD001',
    customerName: 'Alice Wonderland',
    customerEmail: 'alice@example.com',
    date: '2023-11-20',
    total: 114.98,
    items: [
      { name: 'Elegant Floral Maxi Dress', quantity: 1 },
      { name: 'Silk Scarf Print', quantity: 1 },
    ],
    status: 'Pending',
    shippingAddress: '123 Main St, Anytown, USA',
  },
  {
    id: 'ORD002',
    customerName: 'Bob The Builder',
    customerEmail: 'bob@example.com',
    date: '2023-11-22',
    total: 59.99,
    items: [{ name: 'High-Waisted Denim Jeans', quantity: 1 }],
    status: 'Shipped',
    shippingAddress: '456 Oak Ave, Otherville, USA',
  },
  {
    id: 'ORD003',
    customerName: 'Charlie Brown',
    customerEmail: 'charlie@example.com',
    date: '2023-11-18',
    total: 24.99,
    items: [{ name: 'Casual Striped Tee', quantity: 1 }],
    status: 'Delivered',
    shippingAddress: '789 Pine Ln, Sometown, USA',
  },
  {
    id: 'ORD004',
    customerName: 'Diana Prince',
    customerEmail: 'diana@example.com',
    date: '2023-11-25',
    total: 135.49,
    items: [
      { name: 'Bohemian Rhapsody Blouse', quantity: 1 },
      { name: 'Leather Crossbody Bag', quantity: 1 },
    ],
    status: 'Pending',
  },
   {
    id: 'ORD005',
    customerName: 'Eve Harrington',
    customerEmail: 'eve@example.com',
    date: '2023-11-28',
    total: 89.99,
    items: [{ name: 'Lightweight Bomber Jacket', quantity: 1 }],
    status: 'Cancelled',
    shippingAddress: '101 Maple Dr, Anytown, USA',
  }
];
