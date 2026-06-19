/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  PlusCircle, 
  Search, 
  ChevronDown, 
  Download, 
  Printer, 
  Edit, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  X,
  AlertTriangle,
  FileSpreadsheet,
  UploadCloud,
  Image as ImageIcon
} from 'lucide-react';
import { Product } from '../types.ts';

interface ProductsViewProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  selectedSearchProduct: Product | null;
  clearSelectedSearchProduct: () => void;
}

export default function ProductsView({ 
  products, 
  onAddProduct, 
  onEditProduct, 
  onDeleteProduct,
  selectedSearchProduct,
  clearSelectedSearchProduct
}: ProductsViewProps) {
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Highlight search item if user clicked from global search bar
  React.useEffect(() => {
    if (selectedSearchProduct) {
      setSearchTerm(selectedSearchProduct.name);
      setSelectedCategory('');
      setTimeout(() => {
        clearSelectedSearchProduct();
      }, 5000);
    }
  }, [selectedSearchProduct]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formBarcode, setFormBarcode] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formPrice, setFormPrice] = useState('0.00');
  const [formStock, setFormStock] = useState('0');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleProcessFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert("Only graphics format image files are supported in the product catalogue registry.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setFormImageUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Categories helper
  const uniqueCategories = useMemo(() => {
    return Array.from(new Set(products.map(p => p.category)));
  }, [products]);

  // Dynamic calculations for Bento Stats Cards
  const totalSKUs = products.length;
  const lowStockCount = products.filter(p => p.stock <= 14).length;
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  const activePromosCount = 8; // high fidelity constant from screenshot

  // Filter products based on controls
  const filteredProducts = useMemo(() => {
    setCurrentPage(1); // Reset page on filter
    return products.filter(p => {
      const matchSearch = searchTerm.trim() === '' || 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.barcode.includes(searchTerm);
      
      const matchCategory = selectedCategory === '' || p.category === selectedCategory;
      
      return matchSearch && matchCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  // Paginated chunk
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, currentPage]);

  const totalPages = Math.max(Math.ceil(filteredProducts.length / itemsPerPage), 1);

  // Open modal for adding
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    // Auto-generate realistic SKU and Barcode
    const randDigits = Math.floor(1000 + Math.random() * 9000);
    const randBarcode = '4545' + Math.floor(10000000 + Math.random() * 90000000);
    setFormSku(`PRD-${randDigits}-WW`);
    setFormBarcode(randBarcode);
    setFormCategory('Electronics');
    setFormPrice('59.99');
    setFormStock('50');
    setFormImageUrl('https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=120&auto=format&fit=crop&q=60');
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormSku(product.sku);
    setFormBarcode(product.barcode);
    setFormCategory(product.category);
    setFormPrice(product.price.toString());
    setFormStock(product.stock.toString());
    setFormImageUrl(product.imageUrl);
    setIsModalOpen(true);
  };

  // Form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check validation
    if (!formName.trim() || !formSku.trim() || !formBarcode.trim()) {
      alert("Please key in valid product names, SKUs and barcodes.");
      return;
    }

    const priceNum = parseFloat(formPrice);
    const stockNum = parseInt(formStock, 10);

    if (isNaN(priceNum) || priceNum < 0) {
      alert("Key in a valid positive price rate.");
      return;
    }
    if (isNaN(stockNum) || stockNum < 0) {
      alert("Key in a healthy positive integer stock count.");
      return;
    }

    const imgFallback = formImageUrl.trim() !== '' 
      ? formImageUrl.trim() 
      : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=120&auto=format&fit=crop&q=60';

    if (editingProduct) {
      onEditProduct({
        id: editingProduct.id,
        sku: formSku.trim().toUpperCase(),
        barcode: formBarcode.trim(),
        name: formName.trim(),
        category: formCategory,
        price: priceNum,
        stock: stockNum,
        imageUrl: imgFallback
      });
    } else {
      onAddProduct({
        sku: formSku.trim().toUpperCase(),
        barcode: formBarcode.trim(),
        name: formName.trim(),
        category: formCategory,
        price: priceNum,
        stock: stockNum,
        imageUrl: imgFallback
      });
    }

    setIsModalOpen(false);
  };

  // Export to simple CSV file trigger
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "SKU,Barcode,Product Name,Category,Price,Stock\n";
    products.forEach(p => {
      csvContent += `"${p.sku}","${p.barcode}","${p.name}","${p.category}",${p.price},${p.stock}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `proshop_catalog_export_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Simple Print Mode
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fade-in print:p-0">
      
      {/* Page Header (Matches High-Fidelity layout) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 print:hidden">
        <div>
          <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
            <span>Inventory</span>
            <span className="text-[10px]">▶</span>
            <span className="text-slate-800 font-bold">Product Catalog</span>
          </nav>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#000613] tracking-tight">Product Management</h2>
          <p className="text-sm text-slate-500 mt-1">Manage your retail inventory, update pricing, and track stock levels.</p>
        </div>
        
        <button 
          onClick={handleOpenAddModal}
          className="bg-[#ffe494] text-[#4d3c00] hover:bg-[#fed65b] font-bold px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 text-xs font-sans tracking-wide shrink-0 border border-[#fed65b]"
        >
          <PlusCircle size={15} />
          Add New Product
        </button>
      </div>

      {/* Bento Grid Analytics (Matches Mockup exact counts) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 print:hidden">
        
        {/* SKU */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 border-l-4 border-[#735c00] shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total SKUs</span>
            <p className="text-2xl font-black text-[#000613] mt-2">{totalSKUs}</p>
          </div>
          <div className="flex items-center gap-1 text-green-600 text-[11px] font-bold mt-4">
            <span>📈 +12% vs last month</span>
          </div>
        </div>

        {/* Low Stock Alarm */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 border-l-4 border-red-500 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Low Stock Alert</span>
            <p className="text-2xl font-black text-[#000613] mt-2">{lowStockCount}</p>
          </div>
          <div className="flex items-center gap-1 text-red-500 text-[11px] font-bold mt-4">
            <span className="animate-pulse">⚠ Requires immediate action</span>
          </div>
        </div>

        {/* Total Value */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 border-l-4 border-[#001f3f] shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-[#001f3f] uppercase tracking-widest">Total Value</span>
            <p className="text-2xl font-black text-[#000613] mt-2">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          <div className="text-slate-400 text-[11px] font-semibold mt-4">
            Retail market value
          </div>
        </div>

        {/* Active Promos */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 border-l-4 border-[#fed65b] shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Promos</span>
            <p className="text-2xl font-black text-[#000613] mt-2">{activePromosCount}</p>
          </div>
          <div className="flex items-center gap-1 text-[#745c00] text-[11px] font-bold mt-4">
            <span>📢 Ending in 2 days</span>
          </div>
        </div>

      </div>

      {/* Control Card (Matches table control layout) */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Table Filters block */}
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50 print:hidden">
          
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg py-2 pl-9 pr-4 text-xs focus:ring-2 focus:ring-[#735c00] outline-none text-[#111c2c] placeholder-slate-400 font-medium" 
                placeholder="Filter by Name, SKU or Barcode..." 
                type="text"
              />
            </div>

            {/* Category Dropdown Selector */}
            <div className="relative w-full sm:w-48">
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs focus:ring-2 focus:ring-[#735c00] outline-none text-[#111c2c] font-semibold appearance-none"
              >
                <option value="">All Categories</option>
                {uniqueCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

          </div>

          {/* Action buttons (Export & Print) */}
          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            <button 
              onClick={handleExportCSV}
              className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <Download size={14} />
              Export
            </button>
            <button 
              onClick={handlePrint}
              className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <Printer size={14} />
              Print
            </button>
          </div>

        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#000613] text-white text-[11px] tracking-wider uppercase font-sans">
                <th className="px-6 py-4 font-bold">SKU</th>
                <th className="px-6 py-4 font-bold">Barcode</th>
                <th className="px-6 py-4 font-bold">Product Name</th>
                <th className="px-6 py-4 font-bold">Category</th>
                <th className="px-6 py-4 font-bold">Price</th>
                <th className="px-6 py-4 font-bold text-center">Stock Status</th>
                <th className="px-6 py-4 font-bold text-right print:hidden">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-medium">
                    No matching products found in database.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((p) => {
                  return (
                    <tr key={p.id} className="hover:bg-amber-50/20 transition-all duration-150 group">
                      
                      {/* SKU */}
                      <td className="px-6 py-4 font-mono font-bold text-slate-500 whitespace-nowrap">
                        {p.sku}
                      </td>

                      {/* Barcode */}
                      <td className="px-6 py-4 text-slate-500 font-mono whitespace-nowrap">
                        {p.barcode}
                      </td>

                      {/* Name with Image */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <img 
                            src={p.imageUrl} 
                            alt={p.name} 
                            className="w-10 h-10 rounded border border-slate-200 object-cover bg-slate-50"
                            referrerPolicy="no-referrer"
                          />
                          <span className="font-bold text-[#000613]">{p.name}</span>
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-slate-100 text-slate-700 tracking-wide uppercase">
                          {p.category}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4 font-bold text-[#000613] whitespace-nowrap">
                        ${p.price.toFixed(2)}
                      </td>

                      {/* Stock Pill Badge */}
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold inline-block border ${
                          p.stock <= 2 ? 'bg-red-50 text-red-700 border-red-200' :
                          p.stock <= 14 ? 'bg-[#fed65b]/20 text-[#745c00] border-[#fed65b]' :
                          'bg-green-50 text-green-700 border-green-200'
                        }`}>
                          {p.stock.toLocaleString()} Units
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="px-6 py-4 text-right print:hidden whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5 md:opacity-0 group-hover:opacity-100 transition-all">
                          <button 
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 text-slate-600 hover:text-[#735c00] hover:bg-[#ffe088]/20 rounded-md transition-colors"
                            title="Edit Product details"
                          >
                            <Edit size={14} />
                          </button>
                          <button 
                            onClick={() => {
                              if (confirm(`Remove "${p.name}" permanent from the catalog registry?`)) {
                                onDeleteProduct(p.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Dynamic Pagination Footer (Matches Mock pagination styling exactly) */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between flex-col sm:flex-row gap-4">
          <p className="text-xs text-slate-500 font-medium">
            Showing <span className="font-bold text-[#000613]">{(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredProducts.length)}</span> of <span className="font-bold text-[#000613]">{filteredProducts.length}</span> products
          </p>

          <div className="flex items-center gap-1">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 flex items-center justify-center rounded text-xs font-bold transition-all ${
                  currentPage === page 
                    ? 'bg-[#000613] text-white' 
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}

            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

      </div>

      {/* Create / Edit Interactive Drawer Modal (Soft shapes, Level 2 shadow, custom fields) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#000613]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-lg overflow-hidden animate-zoom-in">
            
            {/* Header */}
            <div className="px-6 py-4 bg-[#000613] text-white flex justify-between items-center">
              <h3 className="font-bold text-sm tracking-wide">
                {editingProduct ? `Modify SKU [${editingProduct.sku}]` : "Register New Product Item"}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-300 hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Form Box */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                {/* SKU Code */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    System SKU Code
                  </label>
                  <input
                    type="text"
                    required
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md py-2 px-3 text-xs font-mono focus:ring-2 focus:ring-[#735c00] outline-none"
                    placeholder="e.g. LUM-9023-BX"
                  />
                </div>

                {/* Barcode */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Barcode (UPC/EAN)
                  </label>
                  <input
                    type="text"
                    required
                    value={formBarcode}
                    onChange={(e) => setFormBarcode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md py-2 px-3 text-xs font-mono focus:ring-2 focus:ring-[#735c00] outline-none"
                    placeholder="e.g. 074593821033"
                  />
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Product/Item Display Name
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md py-2 px-3 text-xs font-medium focus:ring-2 focus:ring-[#735c00] outline-none"
                  placeholder="e.g. Lumina Desk Pro Lamp"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                
                {/* Category Selection */}
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Category Tag
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md py-2 px-2 text-xs focus:ring-2 focus:ring-[#735c00] outline-none font-bold"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Home & Living">Home & Living</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Apparel">Apparel</option>
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Retail Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md py-2 px-3 text-xs font-semibold focus:ring-2 focus:ring-[#735c00] outline-none"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Initial Stock Count
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md py-2 px-3 text-xs font-semibold focus:ring-2 focus:ring-[#735c00] outline-none"
                  />
                </div>

              </div>

              {/* Product Image Selection Section with Drag & Drop */}
              <div className="space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Product Display Image
                </label>
                
                {/* Drag & Drop Area */}
                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files?.[0]) { handleProcessFile(e.dataTransfer.files[0]); } }}
                  onClick={() => document.getElementById('product-image-upload')?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center flex flex-col items-center justify-center cursor-pointer transition-all ${
                    isDragging 
                      ? 'border-[#735c00] bg-amber-50/20' 
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100/50 hover:border-slate-300'
                  }`}
                >
                  <input 
                    type="file" 
                    id="product-image-upload" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={(e) => { if (e.target.files?.[0]) { handleProcessFile(e.target.files[0]); } }} 
                  />
                  
                  {formImageUrl ? (
                    <div className="flex items-center gap-4 w-full">
                      <img 
                        src={formImageUrl} 
                        alt="Product Preview" 
                        className="w-14 h-14 rounded-lg object-cover border border-slate-200 bg-white"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-700">Image Loaded Successfully</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[240px]">
                          {formImageUrl.startsWith('data:') ? 'Custom local image file' : formImageUrl}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFormImageUrl('');
                          }}
                          className="text-[10px] text-red-600 hover:underline font-bold mt-1 block"
                        >
                          Clear Image Selection
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <UploadCloud size={24} className="text-[#735c00] mb-2 animate-bounce" />
                      <p className="text-xs font-bold text-slate-700">Drag & drop your product image, or <span className="text-[#735c00] hover:underline">browse files</span></p>
                      <p className="text-[10px] text-slate-400 mt-1">Supports PNG, JPG, GIF formats (Automatic conversion)</p>
                    </>
                  )}
                </div>

                {/* Direct text URL helper */}
                <div>
                  <div className="relative flex py-1.5 items-center">
                    <div className="flex-grow border-t border-slate-100"></div>
                    <span className="flex-shrink mx-2 text-[9px] text-slate-300 font-bold uppercase tracking-wider">Or Paste Photographic Image URL</span>
                    <div className="flex-grow border-t border-slate-100"></div>
                  </div>
                  
                  <input
                    type="url"
                    value={formImageUrl.startsWith('data:') ? '' : formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-md py-2 px-3 text-xs focus:ring-2 focus:ring-[#735c00] outline-none"
                    placeholder="e.g. https://images.unsplash.com/photo-..."
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded text-xs font-bold text-slate-500 hover:bg-slate-50"
                >
                  Cancel Action
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#735c00] text-white rounded text-xs font-black shadow-md hover:brightness-110"
                >
                  {editingProduct ? "Apply Modifications" : "Confirm SKU Registration"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
