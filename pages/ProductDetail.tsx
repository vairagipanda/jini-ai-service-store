import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ApiService } from '../services/api';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, CheckCircle, Truck, ShieldCheck, Tag, ArrowLeft, Youtube, Lock } from 'lucide-react';
import ProductCard from '../components/ProductCard';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true);
      const response = await ApiService.request<Product[]>('getProducts', { _t: Date.now() });
      if (response.success && response.data) {
        const found = response.data.find(p => p.id === id);
        setProduct(found || null);
        
        if (found) {
            const related = response.data
                .filter(p => p.category === found.category && p.id !== found.id)
                .slice(0, 3);
            setRelatedProducts(related);
        }
      }
      setLoading(false);
    };
    fetchProductData();
    window.scrollTo(0, 0);
  }, [id]);

  const handleAddToCart = () => {
    if (isAuthenticated && product) {
        addToCart(product);
    } else {
        navigate('/login');
    }
  };

  const getYoutubeEmbedUrl = (url: string) => {
    if (!url) return null;
    // Extract video ID from standard youtube URLs
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  if (loading) {
    return <div className="min-h-screen bg-[#05060b] flex items-center justify-center text-white">Loading product details...</div>;
  }

  if (!product) {
    return (
        <div className="min-h-screen bg-[#05060b] flex flex-col items-center justify-center text-white">
            <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
            <Link to="/products" className="text-cyan-400 hover:underline">Return to Products</Link>
        </div>
    );
  }

  const embedUrl = product.installationVideoUrl ? getYoutubeEmbedUrl(product.installationVideoUrl) : null;

  return (
    <div className="min-h-screen bg-[#05060b] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Link to="/products" className="inline-flex items-center text-slate-400 hover:text-white mb-6 text-sm font-medium transition">
            <ArrowLeft size={18} className="mr-2" /> Back to Catalog
        </Link>

        {/* Main Product Section */}
        <div className="glass-card rounded-3xl overflow-hidden shadow-2xl mb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                {/* Image Section */}
                <div className="p-8 bg-[#080a14]/70 flex items-center justify-center relative">
                    <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="max-h-[500px] w-auto object-contain rounded-2xl shadow-2xl"
                        onError={(e) => {(e.target as HTMLImageElement).src = 'https://picsum.photos/600/400?grayscale'}}
                    />
                    {product.offerDetails && (
                        <span className="absolute top-6 left-6 bg-gradient-to-r from-rose-500 to-pink-600 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg uppercase tracking-wider">
                            {product.offerDetails}
                        </span>
                    )}
                </div>

                {/* Info Section */}
                <div className="p-8 md:p-12 flex flex-col">
                    <div className="mb-4">
                        <span className="text-cyan-300 text-xs font-semibold uppercase tracking-wider bg-cyan-500/10 border border-cyan-400/20 px-3 py-1 rounded-full">{product.category}</span>
                        <h1 className="text-3xl md:text-4xl font-bold text-white mt-4 mb-4 leading-tight tracking-tight">{product.name}</h1>
                        <p className="text-slate-300 text-base md:text-lg leading-relaxed">{product.shortDescription}</p>
                    </div>

                    <div className="my-6 border-t border-b border-white/10 py-6">
                        <div className="flex items-end gap-4 mb-2">
                             <span className="text-4xl font-bold text-white">{formatPrice(product.price)}</span>
                             {product.discountCode && (
                                 <span className="text-emerald-300 font-mono text-xs bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-400/20 flex items-center">
                                     <Tag size={14} className="mr-1.5" /> Use: {product.discountCode}
                                 </span>
                             )}
                        </div>
                        <p className="text-slate-500 text-xs">One-time payment. Instant digital delivery.</p>
                    </div>

                    <div className="space-y-3.5 mb-8 text-sm">
                        <div className="flex items-center text-slate-300">
                            <CheckCircle className="text-cyan-400 mr-3" size={18} />
                            <span>Instant License Key Generation</span>
                        </div>
                        <div className="flex items-center text-slate-300">
                            <Truck className="text-cyan-400 mr-3" size={18} />
                            <span>Digital Delivery via WhatsApp</span>
                        </div>
                        <div className="flex items-center text-slate-300">
                            <ShieldCheck className="text-cyan-400 mr-3" size={18} />
                            <span>24/7 Premium Support Included</span>
                        </div>
                    </div>

                    <div className="mt-auto">
                        {isAuthenticated ? (
                             <button 
                                onClick={handleAddToCart}
                                className="w-full bg-white hover:bg-cyan-300 text-slate-950 text-base font-bold py-4 rounded-full shadow-lg shadow-white/10 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3"
                            >
                                <ShoppingCart size={20} />
                                Add to Cart
                            </button>
                        ) : (
                             <button 
                                onClick={() => navigate('/login')}
                                className="w-full bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] text-white text-base font-semibold py-4 rounded-full shadow-lg transition-all flex items-center justify-center gap-3"
                            >
                                <Lock size={20} className="text-cyan-300" />
                                Login to Purchase
                            </button>
                        )}
                       
                    </div>
                </div>
            </div>
            
            {/* Full Description Section */}
            <div className="p-8 md:p-12 border-t border-white/10 bg-[#070912]/60">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    <div className="md:col-span-2">
                        <h3 className="text-2xl font-bold text-white mb-6">Product Description</h3>
                        <div className="prose prose-invert max-w-none text-slate-300">
                            <p className="whitespace-pre-line leading-relaxed">{product.description}</p>
                        </div>
                    </div>
                    <div>
                         {embedUrl && (
                             <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/10">
                                 <h4 className="text-white font-semibold mb-4 flex items-center gap-2 text-sm">
                                     <Youtube className="text-rose-500" size={18} />
                                     Installation Guide
                                 </h4>
                                 <div className="aspect-w-16 aspect-h-9 w-full rounded-xl overflow-hidden">
                                     <iframe 
                                        src={embedUrl} 
                                        title="Installation Video"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                        allowFullScreen
                                        className="w-full h-48 md:h-56"
                                     ></iframe>
                                 </div>
                             </div>
                         )}
                    </div>
                </div>
            </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
            <div>
                <h3 className="text-2xl font-bold text-white mb-6">Similar Products</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {relatedProducts.map(p => (
                        <ProductCard key={p.id} product={p} />
                    ))}
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default ProductDetail;