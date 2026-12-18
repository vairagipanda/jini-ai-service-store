import React, { useEffect, useState } from 'react';
import { ApiService } from '../services/api';
import { Product } from '../types';
import { Search, Filter } from 'lucide-react';
import ProductCard from '../components/ProductCard';

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [categories, setCategories] = useState<string[]>(['All']);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const response = await ApiService.request<Product[]>('getProducts', { _t: Date.now() });
    if (response.success && response.data) {
      setProducts(response.data);
      setFilteredProducts(response.data);
      const uniqueCats = Array.from(new Set(response.data.map(p => p.category)));
      setCategories(['All', ...uniqueCats]);
    }
    setLoading(false);
  };

  useEffect(() => {
    let result = products;

    if (categoryFilter !== 'All') {
      result = result.filter(p => p.category === categoryFilter);
    }

    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(lowerTerm) || 
        p.description.toLowerCase().includes(lowerTerm) ||
        p.shortDescription.toLowerCase().includes(lowerTerm)
      );
    }

    setFilteredProducts(result);
  }, [categoryFilter, searchTerm, products]);

  return (
    <div className="min-h-screen bg-[#05060b] py-14 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="mb-10 text-center">
          <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-cyan-400 mb-3">
            FULL CATALOG
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Software <span className="gradient-text-aurora">Solutions</span>
          </h1>
          <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto">
            Browse our catalog of premium AI tools, automation scripts, and subscriptions.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-10 glass-card p-4 rounded-2xl">
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Search software..."
              className="w-full bg-white/[0.04] text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-cyan-400/50 focus:outline-none placeholder-slate-500 border border-white/10 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            <Filter className="text-slate-500 flex-shrink-0" size={18} />
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  categoryFilter === cat 
                    ? 'bg-white text-slate-950 shadow-lg shadow-white/10' 
                    : 'bg-white/[0.05] text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="text-xl">No products found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;