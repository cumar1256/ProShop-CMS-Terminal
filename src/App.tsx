/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.tsx';
import Header from './components/Header.tsx';
import DashboardView from './components/DashboardView.tsx';
import ProductsView from './components/ProductsView.tsx';
import SalesPosView from './components/SalesPosView.tsx';
import CustomersView from './components/CustomersView.tsx';
import SuppliersView from './components/SuppliersView.tsx';
import InventoryView from './components/InventoryView.tsx';
import ReportsView from './components/ReportsView.tsx';
import SettingsView from './components/SettingsView.tsx';
import LoginView from './components/LoginView.tsx';

import { Product, Customer, Supplier, InventoryLog, Sale } from './types.ts';
import { 
  INITIAL_PRODUCTS, 
  INITIAL_CUSTOMERS, 
  INITIAL_SUPPLIERS, 
  INITIAL_INVENTORY_LOGS, 
  INITIAL_SALES_HISTORY 
} from './data.ts';

import {
  supabase,
  testSupabaseConnection,
  fetchProductsFromSupabase,
  upsertProductToSupabase,
  deleteProductFromSupabase,
  fetchCustomersFromSupabase,
  upsertCustomerToSupabase,
  deleteCustomerFromSupabase,
  fetchSuppliersFromSupabase,
  upsertSupplierToSupabase,
  fetchInventoryLogsFromSupabase,
  insertInventoryLogToSupabase,
  fetchSalesFromSupabase,
  insertSaleToSupabase
} from './lib/supabase.ts';

export default function App() {
  const [currentUser, setCurrentUser] = useState<{ name: string; role: string; avatarUrl: string } | null>(() => {
    const saved = localStorage.getItem('proshop_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem('proshop_activeTab') || 'products';
  });

  const [supabaseLoading, setSupabaseLoading] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<{
    checked: boolean;
    connected: boolean;
    message: string;
    missingTables: string[];
  }>({
    checked: false,
    connected: false,
    message: 'Investigating database link...',
    missingTables: []
  });

  // Load state from local storage or fallback to high-fidelity mocks
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('proshop_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('proshop_customers');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('proshop_suppliers');
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [logs, setLogs] = useState<InventoryLog[]>(() => {
    const saved = localStorage.getItem('proshop_logs');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY_LOGS;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('proshop_sales');
    return saved ? JSON.parse(saved) : INITIAL_SALES_HISTORY;
  });

  const [storeName, setStoreName] = useState<string>(() => {
    return localStorage.getItem('proshop_storeName') || 'RetailMaster POS';
  });

  const [taxRate, setTaxRate] = useState<number>(() => {
    const saved = localStorage.getItem('proshop_taxRate');
    return saved ? parseFloat(saved) : 0.08;
  });

  // Track product highlighted from top search bar
  const [selectedSearchProduct, setSelectedSearchProduct] = useState<Product | null>(null);

  // Contact Supabase and retrieve latest records
  useEffect(() => {
    async function initSupabase() {
      setSupabaseLoading(true);
      try {
        const res = await testSupabaseConnection();
        setSupabaseStatus({
          checked: true,
          connected: res.connected,
          message: res.message,
          missingTables: res.missingTables
        });

        if (res.connected && res.missingTables.length === 0) {
          // Fetch products
          const prodList = await fetchProductsFromSupabase();
          if (prodList !== null) {
            if (prodList.length === 0) {
              // Seed defaults so that user has sample data immediately
              for (const p of INITIAL_PRODUCTS) {
                await upsertProductToSupabase(p);
              }
              setProducts(INITIAL_PRODUCTS);
            } else {
              setProducts(prodList);
            }
          }

          // Fetch customers
          const custList = await fetchCustomersFromSupabase();
          if (custList !== null) {
            if (custList.length === 0) {
              for (const c of INITIAL_CUSTOMERS) {
                await upsertCustomerToSupabase(c);
              }
              setCustomers(INITIAL_CUSTOMERS);
            } else {
              setCustomers(custList);
            }
          }

          // Fetch suppliers
          const supList = await fetchSuppliersFromSupabase();
          if (supList !== null) {
            if (supList.length === 0) {
              for (const s of INITIAL_SUPPLIERS) {
                await upsertSupplierToSupabase(s);
              }
              setSuppliers(INITIAL_SUPPLIERS);
            } else {
              setSuppliers(supList);
            }
          }

          // Fetch logs
          const logList = await fetchInventoryLogsFromSupabase();
          if (logList !== null) {
            if (logList.length === 0) {
              for (const l of INITIAL_INVENTORY_LOGS) {
                await insertInventoryLogToSupabase(l);
              }
              setLogs(INITIAL_INVENTORY_LOGS);
            } else {
              setLogs(logList);
            }
          }

          // Fetch sales
          const salesList = await fetchSalesFromSupabase();
          if (salesList !== null) {
            if (salesList.length === 0) {
              for (const s of INITIAL_SALES_HISTORY) {
                await insertSaleToSupabase(s);
              }
              setSales(salesList);
            } else {
              setSales(salesList);
            }
          }
        }
      } catch (err: any) {
        console.error("Failed to connect with Supabase REST API:", err);
      } finally {
        setSupabaseLoading(false);
      }
    }
    initSupabase();
  }, []);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('proshop_activeTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('proshop_currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('proshop_currentUser');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('proshop_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('proshop_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('proshop_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('proshop_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('proshop_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('proshop_storeName', storeName);
  }, [storeName]);

  useEffect(() => {
    localStorage.setItem('proshop_taxRate', taxRate.toString());
  }, [taxRate]);

  // Derived low stock items
  const lowStockProducts = products.filter(p => p.stock <= 14);

  // CALLBACKS FOR STATE MANAGEMENT //

  // Add Product Item
  const handleAddProduct = (newProd: Omit<Product, 'id'>) => {
    const id = 'prod-' + Math.floor(100000 + Math.random() * 900000);
    const product: Product = { ...newProd, id };
    
    setProducts(prev => [product, ...prev]);

    // Log the transaction
    const newLog: InventoryLog = {
      id: 'log-' + Math.floor(100000 + Math.random() * 900000),
      productId: id,
      productName: product.name,
      changeType: 'RESTOCK',
      quantity: product.stock,
      timestamp: new Date().toISOString(),
      userName: currentUser?.name || 'Jane Doe'
    };
    setLogs(prev => [newLog, ...prev]);

    // Non-blocking Supabase insertion
    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
      upsertProductToSupabase(product);
      insertInventoryLogToSupabase(newLog);
    }
  };

  // Edit/Modify Product details
  const handleEditProduct = (modified: Product) => {
    setProducts(prev => prev.map(p => p.id === modified.id ? modified : p));

    // Optional change log trigger
    const oldProduct = products.find(p => p.id === modified.id);
    const stockDiff = modified.stock - (oldProduct ? oldProduct.stock : 0);
    let newLog: InventoryLog | null = null;

    if (stockDiff !== 0) {
      newLog = {
        id: 'log-' + Math.floor(100000 + Math.random() * 900000),
        productId: modified.id,
        productName: modified.name,
        changeType: stockDiff > 0 ? 'RESTOCK' : 'ADJUSTMENT',
        quantity: stockDiff,
        timestamp: new Date().toISOString(),
        userName: currentUser?.name || 'Jane Doe'
      };
      setLogs(prev => [newLog!, ...prev]);
    }

    // Non-blocking Supabase update
    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
      upsertProductToSupabase(modified);
      if (newLog) {
        insertInventoryLogToSupabase(newLog);
      }
    }
  };

  // Delete product
  const handleDeleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));

    // Non-blocking Supabase deletion
    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
      deleteProductFromSupabase(productId);
    }
  };

  // Adjust stock levels manually
  const handleAdjustStock = (productId: string, amount: number, changeType: 'RESTOCK' | 'SALE' | 'ADJUSTMENT' | 'MANUAL_DECREASE') => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return { ...p, stock: Math.max(0, p.stock + amount) };
      }
      return p;
    }));

    const matchedProd = products.find(p => p.id === productId);
    const newLog: InventoryLog = {
      id: 'log-' + Math.floor(100000 + Math.random() * 900000),
      productId,
      productName: matchedProd ? matchedProd.name : 'Unknown SKU',
      changeType,
      quantity: amount,
      timestamp: new Date().toISOString(),
      userName: currentUser?.name || 'Jane Doe'
    };
    setLogs(prev => [newLog, ...prev]);

    // Non-blocking Supabase update
    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0 && matchedProd) {
      const updatedProd = { ...matchedProd, stock: Math.max(0, matchedProd.stock + amount) };
      upsertProductToSupabase(updatedProd);
      insertInventoryLogToSupabase(newLog);
    }
  };

  // Finalize transaction and deduct items from catalog
  const handleCompleteCheckout = (
    cartItems: { productId: string; quantity: number }[],
    subtotal: number,
    discount: number,
    tax: number,
    total: number,
    customerName?: string
  ) => {
    // 1. Deduct stocks
    setProducts(prev => prev.map(p => {
      const cartMatchedIdx = cartItems.findIndex(ci => ci.productId === p.id);
      if (cartMatchedIdx > -1) {
        return { ...p, stock: Math.max(0, p.stock - cartItems[cartMatchedIdx].quantity) };
      }
      return p;
    }));

    // 2. Log adjustments for each item
    const newLogs: InventoryLog[] = cartItems.map(item => {
      const matched = products.find(p => p.id === item.productId);
      return {
        id: 'log-' + Math.floor(100000 + Math.random() * 900000),
        productId: item.productId,
        productName: matched ? matched.name : 'Checkout SKU',
        changeType: 'SALE',
        quantity: -item.quantity,
        timestamp: new Date().toISOString(),
        userName: currentUser?.name || 'Jane Doe'
      };
    });
    setLogs(prev => [...newLogs, ...prev]);

    // 3. Register a new receipt
    const newSale: Sale = {
      id: 'sale-' + Math.floor(100000 + Math.random() * 900000),
      timestamp: new Date().toISOString(),
      items: cartItems.map(item => {
        const p = products.find(p => p.id === item.productId)!;
        return {
          productId: item.productId,
          sku: p.sku,
          name: p.name,
          price: p.price,
          quantity: item.quantity
        };
      }),
      subtotal,
      discount,
      tax,
      total,
      customerName
    };
    setSales(prev => [newSale, ...prev]);

    // 4. Award points if loyalty user is chosen
    if (customerName && customerName !== "Walk-in Customer") {
      const lPointsEarned = Math.floor(subtotal / 10); // 1 pointer for every $10 bills spent
      setCustomers(prev => prev.map(c => {
        if (c.name === customerName) {
          return {
            ...c,
            ordersCount: c.ordersCount + 1,
            totalSpent: c.totalSpent + total,
            loyaltyPoints: c.loyaltyPoints + lPointsEarned
          };
        }
        return c;
      }));
    }

    // 5. Non-blocking Supabase sync
    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
      cartItems.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          const updatedProd = { ...prod, stock: Math.max(0, prod.stock - item.quantity) };
          upsertProductToSupabase(updatedProd);
        }
      });
      newLogs.forEach(l => insertInventoryLogToSupabase(l));
      insertSaleToSupabase(newSale);
      if (customerName && customerName !== "Walk-in Customer") {
        const customer = customers.find(c => c.name === customerName);
        if (customer) {
          const lPointsEarned = Math.floor(subtotal / 10);
          const updatedCustomer = {
            ...customer,
            ordersCount: customer.ordersCount + 1,
            totalSpent: customer.totalSpent + total,
            loyaltyPoints: customer.loyaltyPoints + lPointsEarned
          };
          upsertCustomerToSupabase(updatedCustomer);
        }
      }
    }
  };

  // Add loyalty user
  const handleAddCustomer = (newCustomer: Omit<Customer, 'id'>) => {
    const id = 'cust-' + Math.floor(100000 + Math.random() * 900000);
    const addedCustomer = { ...newCustomer, id };
    setCustomers(prev => [...prev, addedCustomer]);

    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
      upsertCustomerToSupabase(addedCustomer);
    }
  };

  // Edit loyalty user
  const handleEditCustomer = (modified: Customer) => {
    setCustomers(prev => prev.map(c => c.id === modified.id ? modified : c));

    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
      upsertCustomerToSupabase(modified);
    }
  };

  // Delete customer profile
  const handleDeleteCustomer = (customerId: string) => {
    setCustomers(prev => prev.filter(c => c.id !== customerId));

    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
      deleteCustomerFromSupabase(customerId);
    }
  };

  // Add supplier partner
  const handleAddSupplier = (newSupplier: Omit<Supplier, 'id'>) => {
    const id = 'sup-' + Math.floor(100000 + Math.random() * 900000);
    const addedSupplier = { ...newSupplier, id };
    setSuppliers(prev => [...prev, addedSupplier]);

    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
      upsertSupplierToSupabase(addedSupplier);
    }
  };

  // Toggle supplier status active / inactive
  const handleToggleSupplierStatus = (supplierId: string) => {
    const target = suppliers.find(s => s.id === supplierId);
    if (target) {
      const modifiedSupplier = { ...target, status: (target.status === 'Active' ? 'Inactive' : 'Active') as any };
      setSuppliers(prev => prev.map(s => s.id === supplierId ? modifiedSupplier : s));
      
      if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
        upsertSupplierToSupabase(modifiedSupplier);
      }
    }
  };

  // Factory reset core seeds database
  const handleResetDatabase = () => {
    localStorage.removeItem('proshop_products');
    localStorage.removeItem('proshop_customers');
    localStorage.removeItem('proshop_suppliers');
    localStorage.removeItem('proshop_logs');
    localStorage.removeItem('proshop_sales');
    localStorage.removeItem('proshop_storeName');
    localStorage.removeItem('proshop_taxRate');
    
    // Set variables
    setProducts(INITIAL_PRODUCTS);
    setCustomers(INITIAL_CUSTOMERS);
    setSuppliers(INITIAL_SUPPLIERS);
    setLogs(INITIAL_INVENTORY_LOGS);
    setSales(INITIAL_SALES_HISTORY);
    setStoreName('RetailMaster POS');
    setTaxRate(0.08);

    // Push defaults to Supabase if connected
    if (supabaseStatus.connected && supabaseStatus.missingTables.length === 0) {
      const resetSupabase = async () => {
        try {
          // Products
          const { error: pDelErr } = await supabase.from('products').delete().neq('id', 'null');
          if (!pDelErr) {
            for (const p of INITIAL_PRODUCTS) await upsertProductToSupabase(p);
          }
          // Customers
          const { error: cDelErr } = await supabase.from('customers').delete().neq('id', 'null');
          if (!cDelErr) {
            for (const c of INITIAL_CUSTOMERS) await upsertCustomerToSupabase(c);
          }
          // Suppliers
          const { error: sDelErr } = await supabase.from('suppliers').delete().neq('id', 'null');
          if (!sDelErr) {
            for (const s of INITIAL_SUPPLIERS) await upsertSupplierToSupabase(s);
          }
          // Logs
          const { error: lDelErr } = await supabase.from('inventory_logs').delete().neq('id', 'null');
          if (!lDelErr) {
            for (const l of INITIAL_INVENTORY_LOGS) await insertInventoryLogToSupabase(l);
          }
          // Sales
          const { error: saDelErr } = await supabase.from('sales').delete().neq('id', 'null');
          if (!saDelErr) {
            for (const s of INITIAL_SALES_HISTORY) await insertSaleToSupabase(s);
          }
        } catch (err) {
          console.error("Failed to reset Supabase tables:", err);
        }
      };
      resetSupabase();
    }

    alert("Factory resets completed successfully!");
  };

  // Trigger search result transition click-through
  const handleSearchSelectProduct = (product: Product) => {
    setSelectedSearchProduct(product);
    setActiveTab('products');
  };

  // Render correct Active view segment
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView 
            products={products}
            customers={customers}
            sales={sales}
            logs={logs}
            onNavigate={setActiveTab}
            onReplenish={(pid, qty) => handleAdjustStock(pid, qty, 'RESTOCK')}
            onAddProductClick={() => {
              setActiveTab('products');
              // trigger a short delay so user transitions to the view
            }}
          />
        );
      case 'products':
        return (
          <ProductsView 
            products={products}
            onAddProduct={handleAddProduct}
            onEditProduct={handleEditProduct}
            onDeleteProduct={handleDeleteProduct}
            selectedSearchProduct={selectedSearchProduct}
            clearSelectedSearchProduct={() => setSelectedSearchProduct(null)}
          />
        );
      case 'pos':
        return (
          <SalesPosView 
            products={products}
            customers={customers}
            onCompleteCheckout={handleCompleteCheckout}
          />
        );
      case 'customers':
        return (
          <CustomersView 
            customers={customers}
            onAddCustomer={handleAddCustomer}
            onEditCustomer={handleEditCustomer}
            onDeleteCustomer={handleDeleteCustomer}
          />
        );
      case 'suppliers':
        return (
          <SuppliersView 
            suppliers={suppliers}
            onAddSupplier={handleAddSupplier}
            onToggleSupplierStatus={handleToggleSupplierStatus}
          />
        );
      case 'inventory':
        return (
          <InventoryView 
            products={products}
            logs={logs}
            onAdjustStock={handleAdjustStock}
          />
        );
      case 'reports':
        return (
          <ReportsView 
            products={products}
            sales={sales}
          />
        );
      case 'settings':
        return (
          <SettingsView 
            storeName={storeName}
            setStoreName={setStoreName}
            taxRate={taxRate}
            setTaxRate={setTaxRate}
            onResetDatabase={handleResetDatabase}
            currentUser={currentUser}
            onUpdateCurrentUser={setCurrentUser}
            supabaseStatus={supabaseStatus}
            supabaseLoading={supabaseLoading}
          />
        );
      default:
        return <ProductsView products={products} onAddProduct={handleAddProduct} onEditProduct={handleEditProduct} onDeleteProduct={handleDeleteProduct} selectedSearchProduct={selectedSearchProduct} clearSelectedSearchProduct={() => setSelectedSearchProduct(null)} />;
    }
  };

  if (!currentUser) {
    return <LoginView onLogin={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="flex min-h-screen bg-[#f9f9ff] text-[#111c2c] font-sans antialiased">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        lowStockCount={lowStockProducts.length}
        currentUser={currentUser}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[260px] min-h-screen flex flex-col">
        
        {/* Dynamic top control navigation */}
        <Header 
          activeTab={activeTab} 
          products={products}
          lowStockProducts={lowStockProducts}
          onNavigate={setActiveTab}
          onSearchSelectProduct={handleSearchSelectProduct}
          currentUser={currentUser}
          onLogout={() => {
            setCurrentUser(null);
            localStorage.removeItem('proshop_currentUser');
          }}
          supabaseStatus={supabaseStatus}
          supabaseLoading={supabaseLoading}
        />

        {/* Content canvas container */}
        <main className="p-4 md:p-8 flex-1">
          {renderActiveTab()}
        </main>

        {/* Interactive mock Footer */}
        <footer className="py-6 px-4 md:px-8 bg-white border-t border-slate-200 text-[11px] font-bold text-slate-400 mt-auto flex flex-col sm:flex-row justify-between items-center gap-2 print:hidden uppercase tracking-wider font-sans">
          <span>© 2026 ProShop CMS. All rights reserved.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-[#735c00] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#735c00] transition-colors">Support Center</a>
            <a href="#" className="hover:text-[#735c00] transition-colors">API Documentation</a>
          </div>
        </footer>

      </div>
    </div>
  );
}
