export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface Purchase {
  id: string;
  productId: string;
  productName: string;
  purchaseDate: string;
  expiryDate: string;
  active: boolean;
}

export interface User {
  id: string;
  phoneNumber: string; 
  name: string;
  role: UserRole;
  token?: string;
  createdAt?: string;
  purchases?: Purchase[];
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number; // Stored in INR
  shortDescription: string; // New field for card view
  description: string; // Full description for detail view
  imageUrl: string;
  installationVideoUrl?: string; // New field for video
  discountCode?: string;
  offerDetails?: string;
  isHot?: boolean; // Admin marked as top product
}

export interface Blog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  date: string;
}

export interface SiteSettings {
  heroTitle: string;
  heroDescription: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId?: string;
  userName: string;
  userPhone: string;
  items: OrderItem[];
  totalInr: number;
  status: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export interface LoginResponse {
  user: User;
  token: string;
}

// Form types
export interface ProductFormData {
  id?: string; // Optional for edit mode
  name: string;
  category: string;
  price: string;
  shortDescription: string;
  description: string;
  imageUrl: string;
  installationVideoUrl: string;
  discountCode: string;
  offerDetails: string;
  isHot: boolean;
}

export interface BlogFormData {
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP';

export const CURRENCY_RATES: Record<Currency, number> = {
  INR: 1,
  USD: 0.012, 
  EUR: 0.011,
  GBP: 0.0095
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£'
};