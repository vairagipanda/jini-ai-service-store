import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { ApiService } from '../services/api';

const Contact = () => {
  const { user, isAuthenticated } = useAuth();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    setStatus(null);

    const response = await ApiService.request('sendMessage', {
        userId: user.id,
        userName: user.name,
        userPhone: user.phoneNumber,
        message: message
    });

    if (response.success) {
        setStatus({ type: 'success', text: 'Message sent successfully! We will contact you soon.' });
        setMessage('');
    } else {
        setStatus({ type: 'error', text: 'Failed to send message. Please try again.' });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#05060b] py-16 px-4 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10">
        
        {/* Contact Info */}
        <div>
          <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-cyan-400 mb-3">
            CONTACT &amp; SUPPORT
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Get in <span className="gradient-text-aurora">Touch</span>
          </h1>
          <p className="text-slate-400 text-lg mb-12 leading-relaxed">
            Have questions about our AI software? Need a custom automation solution? Reach out to our team of experts.
          </p>

          <div className="space-y-8">
            <div className="flex items-start">
              <div className="flex-shrink-0 bg-cyan-500/10 border border-cyan-400/20 p-3.5 rounded-xl text-cyan-300">
                <Phone size={22} />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-white">Call Us</h3>
                <p className="text-slate-400 mt-1">9575005045</p>
              </div>
            </div>
            
             <div className="flex items-start">
              <div className="flex-shrink-0 bg-purple-500/10 border border-purple-400/20 p-3.5 rounded-xl text-purple-300">
                <MapPin size={22} />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-white">Location</h3>
                <p className="text-slate-400 mt-1">India</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="glass-card p-8 rounded-3xl shadow-2xl">
          {!isAuthenticated ? (
             <div className="text-center py-10">
                 <h2 className="text-xl font-bold text-white mb-4">Please Login to Contact Support</h2>
                 <p className="text-slate-400 mb-6">You need to be signed in to send us a message.</p>
                 <Link to="/login" className="inline-block bg-white hover:bg-cyan-300 text-slate-950 font-semibold py-3 px-8 rounded-full transition">
                     Login Now
                 </Link>
             </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="p-4 bg-white/[0.04] rounded-xl border border-white/10 mb-6">
                 <p className="text-xs text-slate-400">Logged in as:</p>
                 <p className="text-white font-semibold text-lg">{user?.name}</p>
                 <p className="text-slate-400 text-sm">{user?.phoneNumber}</p>
              </div>
              
              {status && (
                  <div className={`p-4 rounded-lg flex items-center gap-3 ${status.type === 'success' ? 'bg-green-900/30 text-green-300 border-green-800' : 'bg-red-900/30 text-red-300 border-red-800'} border`}>
                      {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                      {status.text}
                  </div>
              )}

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-slate-300 mb-2">Message</label>
                <textarea 
                    id="message" 
                    rows={6} 
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-600 focus:outline-none" 
                    placeholder="Describe your issue or inquiry..."
                ></textarea>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition shadow-lg shadow-blue-900/20 flex justify-center items-center gap-2"
              >
                {loading ? 'Sending...' : <><Send size={18} /> Send Message</>}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export default Contact;