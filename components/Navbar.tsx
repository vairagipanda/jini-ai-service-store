import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingCart, LogOut, Shield, Globe, User, CloudOff, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { LOGO_URL, APP_NAME } from '../constants';
import { Currency } from '../types';
import { ApiService } from '../services/api';
import { subscribeSyncStatus, SyncStatus } from '../services/syncQueue';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    online: true,
    pendingCount: 0,
    isSyncing: false,
    lastSyncedAt: null
  });
  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const { cart, totalItems, removeFromCart, totalPriceInr } = useCart();
  const { currency, setCurrency, formatPrice } = useCurrency();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    return subscribeSyncStatus(setSyncStatus);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: 'Blogs', path: '/blogs' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleCheckout = () => {
    if (cart.length === 0) return;

    // Persist order to local cache + Drive JSON sync queue
    void ApiService.request('createOrder', {
      userId: user?.id || '',
      userName: user?.name || 'Guest',
      userPhone: user?.phoneNumber || 'N/A',
      items: cart.map(item => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalInr: totalPriceInr,
      status: 'pending_whatsapp'
    });

    let message = "Hello, I would like to purchase the following products:\n\n";
    cart.forEach(item => {
        message += `- ${item.name} (Qty: ${item.quantity})\n`;
    });
    message += `\nTotal Value: ₹${totalPriceInr}`;
    
    if (user) {
        message += `\n\nMy Details:\nName: ${user.name}\nPhone: ${user.phoneNumber}`;
    } else {
        message += `\n\n(I am a guest user)`;
    }

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/919575005045?text=${encodedMessage}`, '_blank');
  };

  return (
    <nav className="bg-[#05060b]/80 backdrop-blur-xl border-b border-white/[0.08] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-3 group">
              {!logoError ? (
                <img
                  className="h-10 w-auto rounded-lg"
                  src={LOGO_URL}
                  alt={APP_NAME}
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-600 flex items-center justify-center text-slate-950 font-extrabold text-sm shadow-lg shadow-cyan-500/20">
                  J
                </span>
              )}
              <span className="text-white font-semibold tracking-[0.22em] text-sm uppercase group-hover:text-cyan-300 transition-colors">
                JINI AI
              </span>
            </Link>
          </div>

          {/* Center Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`py-2 text-sm font-medium transition-all duration-200 border-b-2 ${
                  isActive(link.path)
                    ? 'text-white border-white'
                    : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right Controls */}
          <div className="hidden md:flex items-center space-x-4">
            {(!syncStatus.online || syncStatus.pendingCount > 0) && (
              <button
                onClick={() => void ApiService.flushQueue()}
                title="Queued changes will sync to Google Drive automatically when online"
                className={`flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full border ${
                  !syncStatus.online
                    ? 'bg-amber-500/10 border-amber-400/30 text-amber-300'
                    : 'bg-cyan-500/10 border-cyan-400/30 text-cyan-300'
                }`}
              >
                {!syncStatus.online ? <CloudOff size={12} /> : <RefreshCw size={12} className={syncStatus.isSyncing ? 'animate-spin' : ''} />}
                <span>
                  {!syncStatus.online
                    ? `Offline (${syncStatus.pendingCount} cached)`
                    : `Syncing ${syncStatus.pendingCount}`}
                </span>
              </button>
            )}
            {/* Currency Switcher */}
            <div className="relative group">
              <button className="flex items-center gap-1.5 text-slate-300 hover:text-white text-xs font-medium px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-white/20 transition">
                <Globe size={14} className="text-cyan-400" />
                {currency}
              </button>
              <div className="absolute right-0 mt-2 w-24 bg-[#0b0d17] rounded-xl shadow-2xl py-1 hidden group-hover:block border border-white/10 backdrop-blur-xl">
                {(['INR', 'USD', 'EUR', 'GBP'] as Currency[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={`block w-full text-left px-4 py-2 text-xs font-medium transition ${currency === c ? 'text-cyan-300 bg-white/10' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Cart Button Desktop */}
            <div className="relative">
              <button 
                onClick={() => setIsCartOpen(!isCartOpen)}
                aria-label="Shopping Cart"
                className="relative text-slate-300 hover:text-white p-2 rounded-full hover:bg-white/[0.06] transition"
              >
                <ShoppingCart size={19} />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center w-5 h-5 text-[11px] font-bold leading-none text-slate-950 bg-gradient-to-r from-cyan-300 to-indigo-400 rounded-full shadow-lg shadow-cyan-500/30">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-2">
                 {isAdmin && (
                  <Link
                    to="/admin"
                    title="Admin Panel"
                    className="flex items-center gap-1.5 bg-indigo-500/15 text-indigo-300 px-3 py-1.5 rounded-full text-xs font-medium border border-indigo-400/30 hover:bg-indigo-500/25 transition"
                  >
                    <Shield size={14} />
                    <span>Admin</span>
                  </Link>
                )}
                
                <Link to="/profile" className="flex items-center gap-2 text-slate-200 hover:text-white px-4 py-1.5 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] transition">
                   <User size={15} className="text-cyan-400" />
                   <span className="text-xs font-medium hidden lg:block">
                      {user?.name.split(' ')[0]}
                   </span>
                </Link>

                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="flex items-center justify-center text-slate-400 hover:text-rose-400 p-2 rounded-full hover:bg-white/[0.05] transition"
                >
                  <LogOut size={17} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="ml-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-white/[0.04] hover:bg-white/[0.1] text-white px-5 py-2 text-sm font-medium transition-all shadow-[0_0_24px_rgba(56,189,248,0.18)] hover:shadow-[0_0_28px_rgba(56,189,248,0.32)]"
              >
                <span>Login</span>
                <span aria-hidden="true" className="text-cyan-300">→</span>
              </Link>
            )}
          </div>

          {/* Mobile menu button & Cart */}
          <div className="md:hidden flex items-center gap-3">
             <div className="text-slate-300 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10">
                {currency}
             </div>
             <button 
                onClick={() => setIsCartOpen(!isCartOpen)}
                aria-label="Shopping Cart"
                className="relative text-slate-300 hover:text-white p-2"
              >
                <ShoppingCart size={20} />
                 {totalItems > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold leading-none text-slate-950 bg-cyan-300 rounded-full">
                    {totalItems}
                  </span>
                )}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle Menu"
              className="text-slate-300 hover:text-white focus:outline-none p-1"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Shared Cart Dropdown (Visible on both Mobile and Desktop) */}
      {isCartOpen && (
        <div className="absolute top-full right-0 md:right-6 mt-2 w-full md:w-96 bg-[#0b0d17]/95 backdrop-blur-2xl border border-white/10 md:rounded-2xl shadow-2xl p-5 z-50 animate-fade-in-up">
          <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-3">
             <h3 className="text-white font-semibold text-base">Shopping Cart ({totalItems})</h3>
             <button onClick={() => setIsCartOpen(false)} className="text-slate-400 hover:text-white">
               <X size={18}/>
             </button>
          </div>
          
          {cart.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-6">Your cart is empty.</p>
          ) : (
            <div className="max-h-64 overflow-y-auto space-y-3">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-start border-b border-white/[0.07] pb-2.5">
                  <div className="flex-1 pr-2">
                    <p className="text-sm font-medium text-white truncate">{item.name}</p>
                    <p className="text-xs text-slate-400">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-rose-400 hover:text-rose-300 p-1">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {cart.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex justify-between text-white font-bold mb-4 text-base">
                  <span>Total</span>
                  <span className="gradient-text-aurora">{formatPrice(totalPriceInr)}</span>
                </div>
                <button 
                  onClick={() => { handleCheckout(); setIsCartOpen(false); }}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 py-3 rounded-full font-bold hover:brightness-110 transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  Checkout via WhatsApp
                </button>
              </div>
          )}
        </div>
      )}

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-[#080a12]/95 backdrop-blur-2xl border-b border-white/10">
          <div className="px-4 pt-3 pb-5 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                  isActive(link.path)
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            <div className="px-4 py-3 text-slate-400 text-xs flex items-center gap-2">
              <span>Currency:</span>
              {(['INR', 'USD', 'EUR', 'GBP'] as Currency[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${currency === c ? 'bg-cyan-400 text-slate-950' : 'bg-white/[0.06] text-slate-300'}`}
                  >
                    {c}
                  </button>
                ))}
            </div>

            {isAuthenticated ? (
              <div className="pt-2 space-y-1 border-t border-white/10">
                 <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/[0.05]"
                  >
                    My Profile
                  </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2.5 rounded-xl text-sm font-medium text-cyan-300 hover:bg-white/[0.05]"
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-white/[0.05]"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2.5 rounded-full text-sm font-semibold bg-white text-slate-950 text-center mt-4"
              >
                Login →
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;