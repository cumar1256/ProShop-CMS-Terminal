/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient } from '@supabase/supabase-js';
import { Product, Customer, Supplier, InventoryLog, Sale } from '../types.ts';

// Use the user-provided Supabase project details
function cleanEnvValue(val: any): string {
  if (typeof val !== 'string') return '';
  let cleaned = val.trim();
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.substring(1, cleaned.length - 1).trim();
  }
  return cleaned;
}

const rawUrl = cleanEnvValue((import.meta as any).env.VITE_SUPABASE_URL);
const SUPABASE_URL = (rawUrl && rawUrl.startsWith('http') 
  ? rawUrl 
  : 'https://wtgngddcmbxsnplmhnag.supabase.co'
).replace(/\/rest\/v1\/?$/, '');

const rawKey = cleanEnvValue((import.meta as any).env.VITE_SUPABASE_ANON_KEY);
const SUPABASE_ANON_KEY = rawKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind0Z25nZGRjbWJ4c25wbG1obmFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE4NjQ5NDYsImV4cCI6MjA5NzQ0MDk0Nn0.dK1GBqu-22TMIWoI-IkS9qmAzeLYz7Id6Ht38RMJjFw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// SQL Schema code to display to users for database setup
export const SUPABASE_SQL_SCHEMA = `-- Create database tables for ProShop CMS Terminal
-- Copy and paste this script directly into your Supabase SQL Editor!

-- 1. Products Table
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  barcode TEXT,
  name TEXT NOT NULL,
  category TEXT,
  price NUMERIC NOT NULL,
  stock INTEGER NOT NULL,
  image_url TEXT
);

-- Enable RLS and insert policy (with drop first to support re-runs safely)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read/write access" ON public.products;
CREATE POLICY "Allow public read/write access" ON public.products FOR ALL USING (true) WITH CHECK (true);

-- 2. Customers Table
CREATE TABLE IF NOT EXISTS public.customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  orders_count INTEGER DEFAULT 0,
  total_spent NUMERIC DEFAULT 0,
  loyalty_points INTEGER DEFAULT 0
);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read/write access" ON public.customers;
CREATE POLICY "Allow public read/write access" ON public.customers FOR ALL USING (true) WITH CHECK (true);

-- 3. Suppliers Table
CREATE TABLE IF NOT EXISTS public.suppliers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  category TEXT,
  status TEXT DEFAULT 'Active'
);

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read/write access" ON public.suppliers;
CREATE POLICY "Allow public read/write access" ON public.suppliers FOR ALL USING (true) WITH CHECK (true);

-- 4. Inventory Logs Table
CREATE TABLE IF NOT EXISTS public.inventory_logs (
  id TEXT PRIMARY KEY,
  product_id TEXT,
  product_name TEXT,
  change_type TEXT,
  quantity INTEGER,
  timestamp TIMESTAMPTZ DEFAULT now(),
  user_name TEXT
);

ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read/write access" ON public.inventory_logs;
CREATE POLICY "Allow public read/write access" ON public.inventory_logs FOR ALL USING (true) WITH CHECK (true);

-- 5. Sales Table
CREATE TABLE IF NOT EXISTS public.sales (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ DEFAULT now(),
  items JSONB NOT NULL,
  subtotal NUMERIC NOT NULL,
  discount NUMERIC DEFAULT 0,
  tax NUMERIC NOT NULL,
  total NUMERIC NOT NULL,
  customer_name TEXT
);

ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read/write access" ON public.sales;
CREATE POLICY "Allow public read/write access" ON public.sales FOR ALL USING (true) WITH CHECK (true);
`;

/**
 * Robustly checks if supabase connection works and if required tables exist.
 */
export async function testSupabaseConnection(): Promise<{ connected: boolean; message: string; missingTables: string[] }> {
  try {
    const missingTables: string[] = [];
    
    // Check products
    const { error: prodError } = await supabase.from('products').select('id').limit(1);
    if (prodError && prodError.code === '42P01') {
      missingTables.push('products');
    }

    // Check customers
    const { error: custError } = await supabase.from('customers').select('id').limit(1);
    if (custError && custError.code === '42P01') {
      missingTables.push('customers');
    }

    // Check suppliers
    const { error: supError } = await supabase.from('suppliers').select('id').limit(1);
    if (supError && supError.code === '42P01') {
      missingTables.push('suppliers');
    }

    // Check inventory_logs
    const { error: logsError } = await supabase.from('inventory_logs').select('id').limit(1);
    if (logsError && logsError.code === '42P01') {
      missingTables.push('inventory_logs');
    }

    // Check sales
    const { error: salesError } = await supabase.from('sales').select('id').limit(1);
    if (salesError && salesError.code === '42P01') {
      missingTables.push('sales');
    }

    if (missingTables.length > 0) {
      return {
        connected: true,
        message: `Supabase authenticated, but ${missingTables.length} tables are missing. Please execute the SQL schema in your console.`,
        missingTables
      };
    }

    return {
      connected: true,
      message: 'Connection fully established and tables validated!',
      missingTables: []
    };
  } catch (err: any) {
    return {
      connected: false,
      message: err.message || 'Network connectivity timeout or DNS failure.',
      missingTables: []
    };
  }
}

// Database Operations

export async function fetchProductsFromSupabase(): Promise<Product[] | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.warn("Supabase fetchProducts warning:", error);
    return null;
  }

  return (data || []).map(row => ({
    id: row.id,
    sku: row.sku,
    barcode: row.barcode || '',
    name: row.name,
    category: row.category || 'General',
    price: Number(row.price),
    stock: Number(row.stock),
    imageUrl: row.image_url || ''
  }));
}

export async function upsertProductToSupabase(product: Product): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .upsert({
      id: product.id,
      sku: product.sku,
      barcode: product.barcode,
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      image_url: product.imageUrl
    });

  if (error) {
    console.warn("Supabase upsertProduct warning:", error);
    return false;
  }
  return true;
}

export async function deleteProductFromSupabase(productId: string): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId);

  if (error) {
    console.warn("Supabase deleteProduct warning:", error);
    return false;
  }
  return true;
}

export async function fetchCustomersFromSupabase(): Promise<Customer[] | null> {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.warn("Supabase fetchCustomers warning:", error);
    return null;
  }

  return (data || []).map(row => ({
    id: row.id,
    name: row.name,
    email: row.email || '',
    phone: row.phone || '',
    ordersCount: Number(row.orders_count || 0),
    totalSpent: Number(row.total_spent || 0),
    loyaltyPoints: Number(row.loyalty_points || 0)
  }));
}

export async function upsertCustomerToSupabase(customer: Customer): Promise<boolean> {
  const { error } = await supabase
    .from('customers')
    .upsert({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      orders_count: customer.ordersCount,
      total_spent: customer.totalSpent,
      loyalty_points: customer.loyaltyPoints
    });

  if (error) {
    console.warn("Supabase upsertCustomer warning:", error);
    return false;
  }
  return true;
}

export async function deleteCustomerFromSupabase(customerId: string): Promise<boolean> {
  const { error } = await supabase
    .from('customers')
    .delete()
    .eq('id', customerId);

  if (error) {
    console.warn("Supabase deleteCustomer warning:", error);
    return false;
  }
  return true;
}

export async function fetchSuppliersFromSupabase(): Promise<Supplier[] | null> {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.warn("Supabase fetchSuppliers warning:", error);
    return null;
  }

  return (data || []).map(row => ({
    id: row.id,
    name: row.name,
    contactPerson: row.contact_person || '',
    email: row.email || '',
    phone: row.phone || '',
    category: row.category || '',
    status: row.status as 'Active' | 'Inactive'
  }));
}

export async function upsertSupplierToSupabase(supplier: Supplier): Promise<boolean> {
  const { error } = await supabase
    .from('suppliers')
    .upsert({
      id: supplier.id,
      name: supplier.name,
      contact_person: supplier.contactPerson,
      email: supplier.email,
      phone: supplier.phone,
      category: supplier.category,
      status: supplier.status
    });

  if (error) {
    console.warn("Supabase upsertSupplier warning:", error);
    return false;
  }
  return true;
}

export async function fetchInventoryLogsFromSupabase(): Promise<InventoryLog[] | null> {
  const { data, error } = await supabase
    .from('inventory_logs')
    .select('*')
    .order('timestamp', { ascending: false });

  if (error) {
    console.warn("Supabase fetchLogs warning:", error);
    return null;
  }

  return (data || []).map(row => ({
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    changeType: row.change_type as any,
    quantity: Number(row.quantity),
    timestamp: row.timestamp,
    userName: row.user_name
  }));
}

export async function insertInventoryLogToSupabase(log: InventoryLog): Promise<boolean> {
  const { error } = await supabase
    .from('inventory_logs')
    .insert({
      id: log.id,
      product_id: log.productId,
      product_name: log.productName,
      change_type: log.changeType,
      quantity: log.quantity,
      timestamp: log.timestamp,
      user_name: log.userName
    });

  if (error) {
    console.warn("Supabase insertLog warning:", error);
    return false;
  }
  return true;
}

export async function fetchSalesFromSupabase(): Promise<Sale[] | null> {
  const { data, error } = await supabase
    .from('sales')
    .select('*')
    .order('timestamp', { ascending: false });

  if (error) {
    console.warn("Supabase fetchSales warning:", error);
    return null;
  }

  return (data || []).map(row => ({
    id: row.id,
    timestamp: row.timestamp,
    items: typeof row.items === 'string' ? JSON.parse(row.items) : row.items,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    tax: Number(row.tax),
    total: Number(row.total),
    customerName: row.customer_name || ''
  }));
}

export async function insertSaleToSupabase(sale: Sale): Promise<boolean> {
  const { error } = await supabase
    .from('sales')
    .insert({
      id: sale.id,
      timestamp: sale.timestamp,
      items: sale.items, // JSONB columns auto-handle JSON objects
      subtotal: sale.subtotal,
      discount: sale.discount,
      tax: sale.tax,
      total: sale.total,
      customer_name: sale.customerName
    });

  if (error) {
    console.warn("Supabase insertSale warning:", error);
    return false;
  }
  return true;
}
