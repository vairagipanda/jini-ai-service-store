import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CurrencyProvider } from './context/CurrencyContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Contact from './pages/Contact';
import Blogs from './pages/Blogs';
import Profile from './pages/Profile';

const App = () => {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <CartProvider>
          <Router>
            <div className="flex flex-col min-h-screen bg-[#05060b] text-slate-100 overflow-x-hidden">
              <Navbar />
              <main className="flex-grow relative z-10">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/blogs" element={<Blogs />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/profile" element={<Profile />} />
                </Routes>
              </main>
              <footer className="bg-[#05060b] border-t border-white/[0.08] py-10 relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
                  <p className="text-slate-400 text-sm">&copy; {new Date().getFullYear()} JINI AI Service. All rights reserved.</p>
                  
                  <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-5 text-sm text-slate-500">
                    <div>
                      Powered by <a href="https://turtbit.com" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 font-medium hover:underline transition">Turtbit</a>
                    </div>
                    <div className="hidden sm:block w-1 h-1 bg-white/20 rounded-full"></div>
                    <div>
                      Designed and developed by <a href="https://bikrammondal.com" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 font-medium hover:underline transition">ABikram Mondal</a>
                    </div>
                  </div>
                </div>
              </footer>
            </div>
          </Router>
        </CartProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
};

export default App;