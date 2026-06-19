/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  ShoppingCart, 
  Trash2, 
  ChevronRight, 
  Tag, 
  User, 
  CreditCard, 
  Search,
  CheckCircle,
  AlertCircle,
  BadgePercent
} from 'lucide-react';
import { Product, Customer } from '../types.ts';

interface SalesPosViewProps {
  products: Product[];
  customers: Customer[];
  onCompleteCheckout: (
    items: { productId: string; quantity: number }[],
    subtotal: number,
    discount: number,
    tax: number,
    total: number,
    customerName?: string
  ) => void;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function SalesPosView({ products, customers, onCompleteCheckout }: SalesPosViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number } | null>(null);
  
  // Checkout Virtual Invoice receipt popup state
  const [recentReceipt, setRecentReceipt] = useState<{
    id: string;
    items: { name: string; quantity: number; price: number }[];
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    customerName: string;
    timestamp: string;
  } | null>(null);

  // Filter Categories list
  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(products.map(p => p.category)))];
  }, [products]);

  // Filter products for pos picker
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  // Selected customer info
  const activeCustomer = useMemo(() => {
    return customers.find(c => c.id === selectedCustomerId) || null;
  }, [customers, selectedCustomerId]);

  // Promo Code Validation
  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'SAVE10') {
      setAppliedPromo({ code: 'SAVE10', percent: 10 });
      setPromoCode('');
    } else if (code === 'GOLD25') {
      setAppliedPromo({ code: 'GOLD25', percent: 25 });
      setPromoCode('');
    } else if (code === 'WELCOME') {
      setAppliedPromo({ code: 'WELCOME', percent: 5 });
      setPromoCode('');
    } else {
      alert("Invalid code. Try entering SAVE10 (10% Off) or GOLD25 (25% Gold Sale)!");
    }
  };

  // Cart operations
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert("Out of stock!");
      return;
    }

    const existingIndex = cart.findIndex(item => item.product.id === product.id);
    if (existingIndex > -1) {
      const currentQty = cart[existingIndex].quantity;
      if (currentQty >= product.stock) {
        alert(`Cannot add more than active stock (${product.stock} units)`);
        return;
      }
      const newCart = [...cart];
      newCart[existingIndex].quantity += 1;
      setCart(newCart);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, delta: number) => {
    const itemIndex = cart.findIndex(item => item.product.id === productId);
    if (itemIndex > -1) {
      const item = cart[itemIndex];
      const newQty = item.quantity + delta;
      
      if (newQty <= 0) {
        setCart(cart.filter(item => item.product.id !== productId));
      } else if (newQty > item.product.stock) {
        alert(`Stock threshold reached limit [Available: ${item.product.stock} units]`);
      } else {
        const newCart = [...cart];
        newCart[itemIndex].quantity = newQty;
        setCart(newCart);
      }
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedPromo(null);
    setSelectedCustomerId('');
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const discount = appliedPromo ? (subtotal * (appliedPromo.percent / 100)) : 0;
  const taxRate = 0.08; // 8% State Tax Standard
  const tax = Math.max(0, (subtotal - discount) * taxRate);
  const total = subtotal - discount + tax;

  // Process checkout transaction
  const handleCheckoutSubmit = () => {
    if (cart.length === 0) {
      alert("Your basket is empty. Please select products first.");
      return;
    }

    // Verify stock checks before finalizing invoice
    for (const item of cart) {
      if (item.quantity > item.product.stock) {
        alert(`Inventory check failed! insufficient stock for ${item.product.name}. Available: ${item.product.stock}`);
        return;
      }
    }

    const customerName = activeCustomer ? activeCustomer.name : "Walk-in Customer";

    // Pass data back up to let parent state modify quantities, logs, and billing history list
    onCompleteCheckout(
      cart.map(item => ({ productId: item.product.id, quantity: item.quantity })),
      subtotal,
      discount,
      tax,
      total,
      customerName
    );

    // Save recent check for printable receipt overlay
    const randReceiptId = 'REC-' + Math.floor(100000 + Math.random() * 900000);
    setRecentReceipt({
      id: randReceiptId,
      items: cart.map(item => ({
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price
      })),
      subtotal,
      discount,
      tax,
      total,
      customerName,
      timestamp: new Date().toISOString()
    });

    // Clear state
    clearCart();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in relative">
      
      {/* Search and item cards grid (2 columns) */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Navigation & POS Title */}
        <div className="flex justify-between items-start flex-col sm:flex-row gap-2">
          <div>
            <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
              <span>Sales Register</span>
              <span>/</span>
              <span className="text-slate-800 font-bold">POS Terminal</span>
            </nav>
            <h2 className="text-2xl font-black text-[#000613] tracking-tight">Active POS Checkout</h2>
            <p className="text-xs text-slate-500">Pick catalog products, apply promotional campaign codes, and cashout immediately.</p>
          </div>

          <div className="flex items-center gap-2 p-2 bg-slate-150 rounded-lg">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Simulated Terminal Online</span>
          </div>
        </div>

        {/* Filter controls and Search bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Quick search input */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#f0f3ff] border-none rounded-lg py-1.5 pl-9 pr-4 text-xs focus:ring-1 focus:ring-[#735c00] outline-none text-[#111c2c] placeholder-slate-400 font-medium" 
              placeholder="Search POS items..." 
              type="text"
            />
          </div>

          {/* Categories slide filter horizontal */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none py-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === cat 
                    ? 'bg-[#000613] text-white' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>

        {/* Catalog Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredProducts.map(p => {
            const isLowStock = p.stock <= 14;
            const isOutOfStock = p.stock <= 0;
            return (
              <div 
                key={p.id}
                onClick={() => !isOutOfStock && addToCart(p)}
                className={`bg-white rounded-xl border p-4 shadow-xs hover:shadow-md hover:border-[#735c00]/30 transition-all cursor-pointer flex flex-col justify-between ${
                  isOutOfStock ? 'opacity-55' : ''
                }`}
              >
                <div>
                  <div className="relative w-full h-28 bg-slate-50 border border-slate-100 rounded-lg overflow-hidden mb-3">
                    <img 
                      src={p.imageUrl} 
                      alt={p.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 right-2 flex flex-col gap-1">
                      <span className="bg-[#000613]/85 text-white text-[9px] font-bold px-2 py-0.5 rounded font-mono">
                        ${p.price.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  
                  <span className="text-[9px] uppercase tracking-wider font-bold text-[#735c00]">{p.category}</span>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1 mt-0.5">{p.name}</h4>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{p.sku}</p>
                </div>

                <div className="mt-4 flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <span className={`text-[10px] font-bold ${
                    isOutOfStock ? 'text-red-500 font-extrabold' : 
                    isLowStock ? 'text-amber-600' : 'text-slate-500'
                  }`}>
                    {isOutOfStock ? 'Sold Out' : `${p.stock} In Stock`}
                  </span>
                  
                  <button
                    disabled={isOutOfStock}
                    className="p-1 px-2.5 bg-[#000613] text-white hover:bg-slate-900 rounded font-bold text-[11px] hover:scale-105 active:scale-95 transition-transform disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
                  >
                    Add +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* POS Cart Sidebar Summary (1 column) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 h-fit space-y-6 flex flex-col justify-between">
        
        {/* Banner Cart header */}
        <div className="pb-3 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-sm text-[#000613] flex items-center gap-1.5">
            <ShoppingCart size={16} className="text-[#735c00]" />
            Cart Register
          </h3>
          <span className="px-2 py-0.5 text-xs font-bold bg-[#001f3f] text-white rounded-full">
            {cart.reduce((sum, i) => sum + i.quantity, 0)} Items
          </span>
        </div>

        {/* Customer picker */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1 text-slate-500 font-sans">
            <User size={13} className="text-[#735c00]" />
            Customer / Account Profile Link
          </label>
          <select
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-bold outline-none text-[#000613] focus:ring-1 focus:ring-[#735c00]"
          >
            <option value="">Walk-In (Anonymous Customer)</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.loyaltyPoints} LP)</option>
            ))}
          </select>
          {activeCustomer && (
            <div className="mt-2 p-2 bg-slate-50 rounded-lg border border-slate-100 text-[10px] flex justify-between">
              <span className="font-bold text-slate-600">Sarah Connor / Bruce Wayne LP:</span>
              <span className="font-bold text-[#735c00]">{activeCustomer.loyaltyPoints} points</span>
            </div>
          )}
        </div>

        {/* Core Cart Items List */}
        <div className="space-y-4 max-h-56 overflow-y-auto pr-1">
          {cart.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              <ShoppingCart size={24} className="mx-auto text-slate-300 mb-2" />
              <p className="font-medium">Selected products will compile here.</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="flex justify-between items-center pb-2.5 border-b border-slate-100 last:border-0 last:pb-0">
                <div className="min-w-0 pr-2">
                  <h5 className="text-xs font-bold text-slate-800 truncate">{item.product.name}</h5>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">${item.product.price.toFixed(2)}/each</p>
                </div>
                
                {/* Math controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center border border-slate-200 rounded overflow-hidden">
                    <button 
                      onClick={() => updateQuantity(item.product.id, -1)}
                      className="px-2 py-0.5 bg-slate-50 hover:bg-slate-100 text-xs font-bold border-r border-slate-200"
                    >
                      -
                    </button>
                    <span className="px-2 text-xs font-mono font-bold text-[#000613]">
                      {item.quantity}
                    </span>
                    <button 
                      onClick={() => updateQuantity(item.product.id, 1)}
                      className="px-2 py-0.5 bg-slate-50 hover:bg-slate-100 text-xs font-bold border-l border-slate-200"
                    >
                      +
                    </button>
                  </div>

                  <button 
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                    title="Remove item"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Promo code block */}
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-150 space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 font-sans">
            <Tag size={12} className="text-[#735c00]" />
            Promotional Coupon Code
          </label>
          <div className="flex gap-2">
            <input 
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              className="flex-1 bg-white border border-slate-200 rounded py-1 px-2 text-xs font-bold outline-none focus:ring-1 focus:ring-[#735c00]"
              placeholder="e.g. SAVE10 / GOLD25"
              type="text"
            />
            <button 
              onClick={handleApplyPromo}
              className="bg-[#000613] text-white hover:bg-slate-950 font-bold px-3 py-1 rounded text-xs transition-colors"
            >
              Apply
            </button>
          </div>
          {appliedPromo && (
            <div className="flex items-center justify-between text-[10px] bg-amber-50 text-[#745c00] p-1.5 rounded font-bold border border-[#fed65b]/50">
              <span className="flex items-center gap-1">
                <BadgePercent size={13} />
                Promo Applied: {appliedPromo.code} (-{appliedPromo.percent}%)
              </span>
              <button 
                onClick={() => setAppliedPromo(null)}
                className="text-red-500 hover:text-red-700 ml-1 font-black"
                title="Discard promo code"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* Calculations checklist */}
        <div className="space-y-2.5 pt-4 border-t border-slate-100 text-xs font-body-md text-slate-600">
          <div className="flex justify-between">
            <span>Basket Subtotal:</span>
            <span className="font-bold text-[#000613]">${subtotal.toFixed(2)}</span>
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-red-500 font-semibold">
              <span>Coupon Discount:</span>
              <span className="font-bold">-${discount.toFixed(2)}</span>
            </div>
          )}

          <div className="flex justify-between">
            <span>Estimated State Tax (8.0%):</span>
            <span className="font-bold text-[#000613]">${tax.toFixed(2)}</span>
          </div>

          <div className="flex justify-between pt-2.5 border-t border-slate-100 text-sm font-bold text-slate-900 bg-slate-50 p-2.5 rounded">
            <span className="text-[#000613]">Outstanding Total:</span>
            <span className="text-base text-[#735c00]">${total.toFixed(2)}</span>
          </div>
        </div>

        {/* Terminate register transaction */}
        <button
          onClick={handleCheckoutSubmit}
          disabled={cart.length === 0}
          className="w-full bg-[#735c00] text-white hover:brightness-110 font-bold p-3.5 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 text-xs uppercase cursor-pointer tracking-wider disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
        >
          <CreditCard size={15} />
          Complete POS Checkout
        </button>

      </div>

      {/* Checkout receipt modal layout popup */}
      {recentReceipt && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-sm overflow-hidden animate-zoom-in font-mono text-xs text-[#000613] p-6 space-y-4">
            
            {/* Header store details */}
            <div className="text-center space-y-1.5 pb-4 border-b-2 border-dashed border-slate-200">
              <h2 className="text-base font-extrabold tracking-tight uppercase">PROSHOP CONSOLE RECEIPT</h2>
              <p className="text-[10px] text-slate-400">REGISTER STATION TERMINAL #104</p>
              <p className="text-[10px] text-slate-400">{new Date(recentReceipt.timestamp).toLocaleDateString()} {new Date(recentReceipt.timestamp).toLocaleTimeString()}</p>
            </div>

            {/* List of checkout items */}
            <div className="space-y-2 py-2 text-[11px] max-h-40 overflow-y-auto">
              <div className="flex justify-between font-bold border-b border-slate-100 pb-1 text-slate-400 text-[9px] uppercase tracking-wider">
                <span>Description</span>
                <span>Qty x Price</span>
                <span>Sub</span>
              </div>
              {recentReceipt.items.map((item, index) => (
                <div key={index} className="flex justify-between font-medium">
                  <span className="truncate max-w-[140px]">{item.name}</span>
                  <span className="text-slate-500">{item.quantity} x ${item.price.toFixed(2)}</span>
                  <span className="font-bold">${(item.quantity * item.price).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Billing totals */}
            <div className="space-y-1.5 pt-3 border-t-2 border-dashed border-slate-200 text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${recentReceipt.subtotal.toFixed(2)}</span>
              </div>
              {recentReceipt.discount > 0 && (
                <div className="flex justify-between text-red-500 font-bold">
                  <span>Discount:</span>
                  <span>-${recentReceipt.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax (8.0%):</span>
                <span>${recentReceipt.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-black text-xs pt-1.5 border-t border-slate-100 mt-1">
                <span>GRAND TOTAL:</span>
                <span>${recentReceipt.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Loyalty and metadata footer */}
            <div className="text-center space-y-1 pt-4 pb-2 border-t border-slate-100 text-[10px] text-slate-400">
              <p className="font-bold text-slate-700">Account: {recentReceipt.customerName}</p>
              <p>Reference: {recentReceipt.id.toUpperCase()}</p>
              <p className="text-emerald-600 font-extrabold mt-1">✓ Transaction captured. Inventories deducted.</p>
            </div>

            {/* Close button print hook */}
            <button
              onClick={() => setRecentReceipt(null)}
              className="w-full bg-[#000613] text-white py-2 rounded text-xs font-bold hover:bg-slate-900 transition-colors uppercase tracking-wider mt-4"
            >
              Done / New Sale
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
