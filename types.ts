export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalSpent: number;
  lastVisit: string;
}

export interface Sale {
  id: string;
  date: string;
  total: number;
  itemsCount: number;
  paymentMethod: string;
  status: 'Completed' | 'Refunded';
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  POS = 'POS',
  STOCK = 'STOCK',
  CLIENTS = 'CLIENTS',
  REPORTS = 'REPORTS',
  SETTINGS = 'SETTINGS',
}