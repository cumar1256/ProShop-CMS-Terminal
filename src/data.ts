/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Customer, Supplier, InventoryLog, Sale } from './types.ts';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    sku: 'LUM-9023-BX',
    barcode: '074593821033',
    name: 'Lumina Desk Pro',
    category: 'Electronics',
    price: 124.99,
    stock: 482,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA3E0PHrpIEAXzg9pjuwq6o6tXIy-KJbu0bF1FFxd5pHHUy6ok1viOhLsxcck3bZvQ6EULHdMrsCLdlYyNndhb8vXd1p2bXUXYQ2SMvkYxtFXYX9RKLYBvmS5E0G-DhpmCQXDmCLsqc6vnm63uytfgr-moOIfyREyerIgdCFjLCChhjwRhUWGtqaD9htCYWdLKT74pQ8aVANGzH0U68BYr9Aa5TslYgnr_rHH1qLXRyLBFRUwgheuwl8gcAIlJ0WKwDncTV-icq1qDP',
  },
  {
    id: 'prod-2',
    sku: 'CRF-2210-WW',
    barcode: '112233445566',
    name: 'Artisan Coffee Mug Set',
    category: 'Home & Living',
    price: 34.50,
    stock: 12,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAR1nl5jr7Cj-ptLVMHSinXvLvP8VMM4Kbj5dsdM_W1I12sKgH5fnIw7XoDxh-C4Tmf80Vy9P5HyT6j_I94hWutvRxxaOE04kW0roFKGDG0E17NxoQ7qQagwoGCG2n1-Y3EfbhUQj4INsElEsVTNRBuU5tZp7xP19Izs05e69UMO0bH7d60UySql14mBEN5Ng_RkI0FjNK7IAaHezzp8vqxre78hx9jP0P5X6njSrDOMazG6B_lEzPjrRpKYxFrBUhFrYmXd7332V6M',
  },
  {
    id: 'prod-3',
    sku: 'VLT-7712-BK',
    barcode: '987654321000',
    name: 'Executive Leather Wallet',
    category: 'Accessories',
    price: 89.00,
    stock: 1024,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCqRQNkAEKsFD5-LXMLNAkumV-xM4ImY059k8hXTvv-0h3bLsOeCJL6kt-g3WqnVQYaPiupMStb8jahtf8Z5vefyqYbrLP38saXZWi2sOh3-fZkhU3se1kZyyuStldTdBLIhFc0AmtG5BYcLHr25UPkU6XtemfE9tSOEn0RFO9pQSHoxJrOElYumqSWuE3DoMIOvAlgrHrnTN4niGZG9_5fXuNZKweM9t4PK1mFQoE6fjuHnpKdAEmcPq8nb8OCasgeNAM9OM4PieUD',
  },
  {
    id: 'prod-4',
    sku: 'AUD-5500-SR',
    barcode: '454567678989',
    name: 'SonicWave Wireless',
    category: 'Electronics',
    price: 299.99,
    stock: 2,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCx13gWNk8C0qemC7I1LzjaNfU_6HB9a59Wx6FwJ5k5Ni2FYApij3sD2WxcYENLFd3h5ajPS9xWhAKqcZWy_zz3zCVYCwBvk6s6Aee0gPBXSy8uo7In_tRZIaMSfFO-j8Sktc8dJkZwgwvY0ppX3syE2NLQS_wTFQVAERRqs4ek1IlV902CCpCVGxjg-JDurV6CrUwFEx08oOWEFu67s3Vno37ncz1oYcgHtOSiAUWvsZG93t0aFomCiH65i6MJ4J22wEv2a9-GKcpE',
  },
  {
    id: 'prod-5',
    sku: 'KBD-4420-WW',
    barcode: '334455667788',
    name: 'Apex Mechanical Keyboard',
    category: 'Electronics',
    price: 159.00,
    stock: 45,
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=120&auto=format&fit=crop&q=60',
  },
  {
    id: 'prod-6',
    sku: 'THM-8012-SL',
    barcode: '778899001122',
    name: 'Titanium Thermos Pro',
    category: 'Home & Living',
    price: 45.00,
    stock: 140,
    imageUrl: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=120&auto=format&fit=crop&q=60',
  },
  {
    id: 'prod-7',
    sku: 'BPK-2210-BK',
    barcode: '121314151617',
    name: 'Stealth Travel Backpack',
    category: 'Accessories',
    price: 110.00,
    stock: 5,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=120&auto=format&fit=crop&q=60',
  },
  {
    id: 'prod-8',
    sku: 'CHG-3050-PH',
    barcode: '998877665544',
    name: 'Minimalist Charging Pad',
    category: 'Electronics',
    price: 39.99,
    stock: 98,
    imageUrl: 'https://images.unsplash.com/photo-1622445262465-2481c4574875?w=120&auto=format&fit=crop&q=60',
  },
  {
    id: 'prod-9',
    sku: 'ORG-1024-WD',
    barcode: '556677889900',
    name: 'Oakwood Desk Organizer',
    category: 'Home & Living',
    price: 28.00,
    stock: 11,
    imageUrl: 'https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=120&auto=format&fit=crop&q=60',
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'Sarah Connor',
    email: 'sarah.connor@cyberdyne.com',
    phone: '555-0199',
    ordersCount: 14,
    totalSpent: 1240.50,
    loyaltyPoints: 124,
  },
  {
    id: 'cust-2',
    name: 'Bruce Wayne',
    email: 'bruce@waynecorp.com',
    phone: '555-1939',
    ordersCount: 42,
    totalSpent: 15450.00,
    loyaltyPoints: 1545,
  },
  {
    id: 'cust-3',
    name: 'Tony Stark',
    email: 'tony@starkindustries.com',
    phone: '555-4668',
    ordersCount: 89,
    totalSpent: 28450.00,
    loyaltyPoints: 2845,
  },
  {
    id: 'cust-4',
    name: 'Peter Parker',
    email: 'peter.parker@dailybugle.com',
    phone: '555-6277',
    ordersCount: 3,
    totalSpent: 145.20,
    loyaltyPoints: 14,
  },
  {
    id: 'cust-5',
    name: 'Ada Lovelace',
    email: 'ada@analyticalengine.org',
    phone: '555-1843',
    ordersCount: 18,
    totalSpent: 2150.00,
    loyaltyPoints: 215,
  }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Lumina Tech Enterprises',
    contactPerson: 'David Vance',
    email: 'vance@luminatech.com',
    phone: '415-555-0142',
    category: 'Electronics',
    status: 'Active',
  },
  {
    id: 'sup-2',
    name: 'Artisanal Clay & Crafts LLC',
    contactPerson: 'Elena Rossi',
    email: 'rossi@artisanclay.com',
    phone: '312-555-0189',
    category: 'Home & Living',
    status: 'Active',
  },
  {
    id: 'sup-3',
    name: 'Apex Manufacturing Co.',
    contactPerson: 'Marcus Vance',
    email: 'm.vance@apexmfg.com',
    phone: '206-555-0112',
    category: 'Industrial',
    status: 'Active',
  },
  {
    id: 'sup-4',
    name: 'Summit Wearables & Goods',
    contactPerson: 'Teresa Hill',
    email: 'hill@summitwear.com',
    phone: '617-555-0177',
    category: 'Accessories',
    status: 'Active',
  },
  {
    id: 'sup-5',
    name: 'Global Audio Distributors',
    contactPerson: 'Kenji Sato',
    email: 'sato@globalaudio.jp',
    phone: '81-3-5555-0199',
    category: 'Electronics',
    status: 'Inactive',
  }
];

export const INITIAL_INVENTORY_LOGS: InventoryLog[] = [
  {
    id: 'log-1',
    productId: 'prod-1',
    productName: 'Lumina Desk Pro',
    changeType: 'RESTOCK',
    quantity: 100,
    timestamp: '2026-06-18T14:30:00Z',
    userName: 'Jane Doe',
  },
  {
    id: 'log-2',
    productId: 'prod-2',
    productName: 'Artisan Coffee Mug Set',
    changeType: 'SALE',
    quantity: -2,
    timestamp: '2026-06-18T16:15:00Z',
    userName: 'Jane Doe',
  },
  {
    id: 'log-3',
    productId: 'prod-4',
    productName: 'SonicWave Wireless',
    changeType: 'ADJUSTMENT',
    quantity: -1,
    timestamp: '2026-06-19T08:00:00Z',
    userName: 'Jane Doe',
  },
  {
    id: 'log-4',
    productId: 'prod-3',
    productName: 'Executive Leather Wallet',
    changeType: 'RESTOCK',
    quantity: 500,
    timestamp: '2026-06-19T09:45:00Z',
    userName: 'Jane Doe',
  }
];

export const INITIAL_SALES_HISTORY: Sale[] = [
  {
    id: 'sale-1001',
    timestamp: '2026-06-18T10:14:00Z',
    items: [
      { productId: 'prod-1', sku: 'LUM-9023-BX', name: 'Lumina Desk Pro', price: 124.99, quantity: 1 },
      { productId: 'prod-2', sku: 'CRF-2210-WW', name: 'Artisan Coffee Mug Set', price: 34.50, quantity: 2 },
    ],
    subtotal: 193.99,
    discount: 10.00,
    tax: 14.72,
    total: 198.71,
    customerName: 'Sarah Connor',
  },
  {
    id: 'sale-1002',
    timestamp: '2026-06-18T15:42:00Z',
    items: [
      { productId: 'prod-3', sku: 'VLT-7712-BK', name: 'Executive Leather Wallet', price: 89.00, quantity: 3 },
    ],
    subtotal: 267.00,
    discount: 0,
    tax: 21.36,
    total: 288.36,
    customerName: 'Bruce Wayne',
  },
  {
    id: 'sale-1003',
    timestamp: '2026-06-19T08:12:00Z',
    items: [
      { productId: 'prod-4', sku: 'AUD-5500-SR', name: 'SonicWave Wireless', price: 299.99, quantity: 1 },
      { productId: 'prod-8', sku: 'CHG-3050-PH', name: 'Minimalist Charging Pad', price: 39.99, quantity: 1 },
    ],
    subtotal: 339.98,
    discount: 25.00,
    tax: 25.20,
    total: 340.18,
    customerName: 'Tony Stark',
  }
];
