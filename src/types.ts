/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpent: number;
  loyaltyPoints: number;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  category: string;
  status: 'Active' | 'Inactive';
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  changeType: 'RESTOCK' | 'SALE' | 'ADJUSTMENT' | 'MANUAL_DECREASE';
  quantity: number; // Positive for restock, negative for sale/decrease
  timestamp: string;
  userName: string;
}

export interface Sale {
  id: string;
  timestamp: string;
  items: {
    productId: string;
    sku: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  customerName?: string;
}
