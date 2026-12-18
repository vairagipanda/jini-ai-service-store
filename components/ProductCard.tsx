import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Tag, ArrowRight, Lock } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleAdd = () => {
    if (isAuthenticated) {
        addToCart(product);
    } else {
        navigate('/login');
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden hover:border-cyan-400/40 transition-all duration-300 flex flex-col h-full group relative">
      {/* Subtle top-right aurora glow on hover */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-indigo-500/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="relative h-52 bg-[#080a14] overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {(e.target as HTMLImageElement).src = 'https://picsum.photos/400/300?grayscale'}}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090b14] via-transparent to-transparent opacity-80" />
        </Link>
        {product.offerDetails && (
          <span className="absolute top-3.5 left-3.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
            {product.offerDetails}
          </span>
        )}
        {product.isHot && (
          <span className="absolute top-3.5 right-3.5 bg-amber-400 text-slate-950 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
            HOT
          </span>
        )}
      </div>
      
      <div className="p-6 flex-grow flex flex-col relative z-10">
        <div className="flex justify-between items-center gap-2 mb-3">
          <span className="text-cyan-300 text-[11px] font-semibold uppercase tracking-wider bg-cyan-500/10 border border-cyan-400/20 px-2.5 py-1 rounded-full">
            {product.category}
          </span>
          {product.discountCode && (
            <span className="flex items-center text-emerald-300 text-[11px] font-mono bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-400/20">
              <Tag size={11} className="mr-1" />
              {product.discountCode}
            </span>
          )}
        </div>
        
        <Link to={`/product/${product.id}`} className="block group-hover:text-cyan-300 transition-colors">
            <h3 className="text-lg font-bold text-white mb-2 tracking-tight">{product.name}</h3>
        </Link>
        <p className="text-slate-400 text-sm mb-5 line-clamp-2 flex-grow leading-relaxed">
            {product.shortDescription || product.description.substring(0, 100) + "..."}
        </p>
        
        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between mt-auto">
          <div>
            <span className="text-xl font-bold text-white tracking-tight">{formatPrice(product.price)}</span>
          </div>
          {isAuthenticated ? (
            <button 
                onClick={handleAdd}
                className="bg-white text-slate-950 hover:bg-cyan-300 hover:scale-105 active:scale-95 px-4 py-2 rounded-full font-semibold text-xs flex items-center transition-all duration-200 shadow-lg shadow-white/10"
            >
                <ShoppingCart size={15} className="mr-1.5" />
                Add to Cart
            </button>
          ) : (
            <button 
                onClick={handleAdd}
                className="bg-white/[0.06] border border-white/15 text-slate-200 hover:bg-white/[0.12] hover:text-white px-4 py-2 rounded-full font-semibold text-xs flex items-center transition-all duration-200"
            >
                <Lock size={14} className="mr-1.5 text-cyan-300" />
                Login
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;