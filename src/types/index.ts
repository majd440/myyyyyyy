// ===== ENTITY TYPES =====

export interface Product {
  id: string;
  name: string;
  code: string;
  cat: string;
  cost: number;
  price: number;
  qty: number | '';
  unit: string;
  desc: string;
  img: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  updatedAt: string;
}

export interface SaleItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface Sale {
  id: string;
  invoice: string;
  date: string;
  customer: string;
  items: SaleItem[];
  sub: number;
  disc: number;
  discAmt: number;
  total: number;
  createdAt: string;
}

export interface AppData {
  version: number;
  lastSync: string;
  products: Product[];
  categories: Category[];
  sales: Sale[];
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export type PageId = 'dashboard' | 'pos' | 'products' | 'categories' | 'sales';
