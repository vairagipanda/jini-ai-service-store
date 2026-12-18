import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiService } from '../services/api';
import { ProductFormData, Product, User, Purchase, BlogFormData, Blog, SiteSettings } from '../types';
import { LayoutDashboard, Save, AlertCircle, CheckCircle, Upload, Trash2, Edit, Gift, Eye, X, Clock, Calendar, Video, FileText, Send, Settings } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

const Admin = () => {
  const { user, isAdmin } = useAuth();
  const { formatPrice } = useCurrency();
  const [activeTab, setActiveTab] = useState<'add' | 'manage' | 'users' | 'blogs' | 'settings'>('add');
  
  // Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({ heroTitle: '', heroDescription: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Assign Product State
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [assignProductId, setAssignProductId] = useState('');
  const [assignExpiryDate, setAssignExpiryDate] = useState('');

  // View/Renew Subs State
  const [subsModalOpen, setSubsModalOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [editingPurchaseId, setEditingPurchaseId] = useState<string | null>(null);
  const [renewDate, setRenewDate] = useState('');

  // Product Form State
  const initialProductFormState: ProductFormData = {
    name: '',
    category: '',
    price: '',
    shortDescription: '',
    description: '',
    imageUrl: '',
    installationVideoUrl: '',
    discountCode: '',
    offerDetails: '',
    isHot: false
  };
  const [formData, setFormData] = useState<ProductFormData>(initialProductFormState);
  const [isEditMode, setIsEditMode] = useState(false);

  // Blog Form State
  const initialBlogForm: BlogFormData = { title: '', excerpt: '', content: '', imageUrl: '' };
  const [blogForm, setBlogForm] = useState<BlogFormData>(initialBlogForm);

  useEffect(() => {
    if (activeTab === 'manage') fetchProducts();
    if (activeTab === 'users') { fetchUsers(); fetchProducts(); }
    if (activeTab === 'blogs') fetchBlogs();
    if (activeTab === 'settings') fetchSettings();
  }, [activeTab]);

  const fetchProducts = async () => {
    setLoading(true);
    const res = await ApiService.request<Product[]>('getProducts', { _t: Date.now() });
    if (res.success && res.data) setProducts(res.data);
    setLoading(false);
  };

  const fetchUsers = async () => {
    setLoading(true);
    const res = await ApiService.request<User[]>('getUsers', { _t: Date.now() });
    if (res.success && res.data) setUsersList(res.data);
    setLoading(false);
  };

  const fetchBlogs = async () => {
    setLoading(true);
    const res = await ApiService.request<Blog[]>('getBlogs', { _t: Date.now() });
    if (res.success && res.data) setBlogs(res.data);
    setLoading(false);
  };

  const fetchSettings = async () => {
    setLoading(true);
    const res = await ApiService.request<SiteSettings>('getSettings', { _t: Date.now() });
    if (res.success && res.data) setSiteSettings(res.data);
    setLoading(false);
  };

  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleBlogChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setBlogForm({ ...blogForm, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isBlog = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await compressImage(file);
      if (isBlog) {
        setBlogForm({ ...blogForm, imageUrl: base64 });
      } else {
        setFormData({ ...formData, imageUrl: base64 });
      }
    } catch (err) { alert("Error processing image."); }
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const maxWidth = 400;
          const scaleSize = maxWidth / img.width;
          canvas.width = maxWidth;
          canvas.height = img.height * scaleSize;
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        };
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const action = isEditMode ? 'updateProduct' : 'addProduct';
    const res = await ApiService.request(action, formData);
    if (res.success) {
      setMessage({ type: 'success', text: isEditMode ? 'Product Updated' : 'Product Added' });
      setFormData(initialProductFormState);
      setIsEditMode(false);
      if (activeTab === 'manage') fetchProducts(); 
    } else {
      setMessage({ type: 'error', text: res.message || 'Operation failed' });
    }
    setLoading(false);
  };

  const handleBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await ApiService.request('addBlog', blogForm);
    if (res.success) {
        setMessage({ type: 'success', text: 'Blog Posted' });
        setBlogForm(initialBlogForm);
        fetchBlogs();
    } else {
        setMessage({ type: 'error', text: 'Failed to post blog' });
    }
    setLoading(false);
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await ApiService.request('saveSettings', siteSettings);
    if (res.success) {
        setMessage({ type: 'success', text: 'Site settings updated successfully' });
    } else {
        setMessage({ type: 'error', text: 'Failed to update settings' });
    }
    setLoading(false);
  };

  const handleDeleteBlog = async (id: string) => {
      if(!window.confirm("Are you sure you want to delete this blog post?")) return;
      setLoading(true);
      const res = await ApiService.request('deleteBlog', { id });
      if (res.success) {
          setMessage({ type: 'success', text: 'Blog deleted successfully' });
          setBlogs(blogs.filter(b => b.id !== id));
      } else {
          setMessage({ type: 'error', text: 'Failed to delete blog' });
      }
      setLoading(false);
  };

  const handleEdit = (product: Product) => {
    setFormData({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      shortDescription: product.shortDescription || '',
      description: product.description,
      imageUrl: product.imageUrl,
      installationVideoUrl: product.installationVideoUrl || '',
      discountCode: product.discountCode || '',
      offerDetails: product.offerDetails || '',
      isHot: product.isHot || false
    });
    setIsEditMode(true);
    setActiveTab('add');
    setMessage({ type: 'success', text: 'Editing product. Make changes below.' });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    setLoading(true);
    const res = await ApiService.request('deleteProduct', { id });
    if (res.success) {
        setProducts(products.filter(p => p.id !== id));
        setMessage({ type: 'success', text: 'Product deleted successfully' });
    } else {
        setMessage({ type: 'error', text: 'Failed to delete' });
    }
    setLoading(false);
  };

  // ASSIGN LOGIC
  const openAssignModal = (user: User) => {
    setSelectedUser(user);
    setAssignProductId('');
    setAssignExpiryDate('');
    setAssignModalOpen(true);
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !assignProductId || !assignExpiryDate) return;

    const product = products.find(p => p.id === assignProductId);
    if (!product) return;

    setLoading(true);
    const res = await ApiService.request('assignProduct', {
        userId: selectedUser.id,
        productId: product.id,
        productName: product.name,
        expiryDate: assignExpiryDate
    });

    if (res.success) {
        setMessage({ type: 'success', text: `Assigned ${product.name} to ${selectedUser.name}` });
        setAssignModalOpen(false);
        fetchUsers(); 
    } else {
        setMessage({ type: 'error', text: res.message || 'Failed to assign' });
    }
    setLoading(false);
  };

  // SUBSCRIPTION MANAGEMENT LOGIC
  const openSubsModal = (user: User) => {
    setViewingUser(user);
    setSubsModalOpen(true);
    setEditingPurchaseId(null);
  };

  const handleEditExpiry = (purchase: Purchase) => {
    setEditingPurchaseId(purchase.id);
    const datePart = purchase.expiryDate.split('T')[0];
    setRenewDate(datePart);
  };

  const saveExpiry = async (purchaseId: string) => {
    if(!viewingUser) return;
    setLoading(true);
    const res = await ApiService.request('updateUserPurchase', {
        userId: viewingUser.id,
        purchaseId,
        expiryDate: renewDate
    });
    
    if (res.success) {
        setMessage({ type: 'success', text: 'Subscription updated successfully' });
        const updatedPurchases = viewingUser.purchases?.map(p => 
            p.id === purchaseId ? { ...p, expiryDate: renewDate } : p
        );
        setViewingUser({ ...viewingUser, purchases: updatedPurchases });
        setEditingPurchaseId(null);
        fetchUsers(); 
    } else {
        setMessage({ type: 'error', text: res.message || 'Failed to update' });
    }
    setLoading(false);
  };

  const sendPaymentReminder = (purchase: Purchase) => {
    if (!viewingUser) return;
    
    const expiryDateStr = new Date(purchase.expiryDate).toLocaleDateString();
    const productInfo = products.find(p => p.id === purchase.productId);
    const priceMsg = productInfo ? `Total amount due: ${formatPrice(productInfo.price)}` : 'Please pay the renewal fee.';
    
    const message = `Hello ${viewingUser.name}, your subscription for *${purchase.productName}* expires on *${expiryDateStr}*. ${priceMsg} Please pay to continue utilizing the services.`;
    
    const url = `https://wa.me/${viewingUser.phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#05060b] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-slate-800 p-3 rounded-lg text-blue-500"><LayoutDashboard size={32} /></div>
          <div><h1 className="text-3xl font-extrabold text-white">Admin Dashboard</h1></div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b border-slate-800 pb-1 overflow-x-auto">
            <button onClick={() => setActiveTab('add')} className={`pb-3 px-4 font-medium transition whitespace-nowrap ${activeTab === 'add' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-400 hover:text-white'}`}>
                {isEditMode ? 'Edit Product' : 'Add Product'}
            </button>
            <button onClick={() => { setActiveTab('manage'); setIsEditMode(false); setFormData(initialProductFormState); }} className={`pb-3 px-4 font-medium transition whitespace-nowrap ${activeTab === 'manage' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-400 hover:text-white'}`}>
                Manage Products
            </button>
            <button onClick={() => setActiveTab('users')} className={`pb-3 px-4 font-medium transition whitespace-nowrap ${activeTab === 'users' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-400 hover:text-white'}`}>
                User Management
            </button>
            <button onClick={() => setActiveTab('blogs')} className={`pb-3 px-4 font-medium transition whitespace-nowrap ${activeTab === 'blogs' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-400 hover:text-white'}`}>
                Manage Blogs
            </button>
            <button onClick={() => setActiveTab('settings')} className={`pb-3 px-4 font-medium transition whitespace-nowrap ${activeTab === 'settings' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-400 hover:text-white'}`}>
                Site Settings
            </button>
        </div>

        {/* Content Area */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden p-6 relative">
            {message && (
                <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${message.type === 'success' ? 'bg-green-900/30 text-green-300 border-green-800' : 'bg-red-900/30 text-red-300 border-red-800'} border`}>
                    {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    {message.text}
                </div>
            )}

            {/* ASSIGN MODAL */}
            {assignModalOpen && selectedUser && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
                    <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl w-full max-w-md shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-4">Assign Product to {selectedUser.name}</h3>
                        <form onSubmit={handleAssignSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Select Product</label>
                                <select 
                                    required 
                                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white"
                                    value={assignProductId}
                                    onChange={(e) => setAssignProductId(e.target.value)}
                                >
                                    <option value="">-- Choose Product --</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} - {formatPrice(p.price)}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Subscription Expiry Date</label>
                                <input 
                                    type="date" 
                                    required 
                                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white"
                                    value={assignExpiryDate}
                                    onChange={(e) => setAssignExpiryDate(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-bold">Assign</button>
                                <button type="button" onClick={() => setAssignModalOpen(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-2 rounded">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* SUBSCRIPTION VIEW/EDIT MODAL */}
            {subsModalOpen && viewingUser && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
                    <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl w-full max-w-4xl shadow-2xl relative max-h-[90vh] overflow-y-auto">
                        <button onClick={() => setSubsModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                            <X size={24} />
                        </button>
                        <h3 className="text-xl font-bold text-white mb-1">Subscriptions for {viewingUser.name}</h3>
                        <p className="text-slate-500 mb-6 text-sm">Phone: {viewingUser.phoneNumber}</p>
                        
                        {!viewingUser.purchases || viewingUser.purchases.length === 0 ? (
                             <p className="text-slate-400 text-center py-8">No subscriptions found for this user.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-800 text-sm">
                                    <thead className="bg-slate-800/50">
                                        <tr>
                                            <th className="px-4 py-3 text-left font-medium text-slate-400">Product</th>
                                            <th className="px-4 py-3 text-left font-medium text-slate-400">Purchased</th>
                                            <th className="px-4 py-3 text-left font-medium text-slate-400">Expires</th>
                                            <th className="px-4 py-3 text-left font-medium text-slate-400">Status</th>
                                            <th className="px-4 py-3 text-right font-medium text-slate-400">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800">
                                        {viewingUser.purchases.map(sub => {
                                            const isEditing = editingPurchaseId === sub.id;
                                            const isExpired = new Date(sub.expiryDate) < new Date();
                                            return (
                                                <tr key={sub.id} className="hover:bg-slate-800/30">
                                                    <td className="px-4 py-3 text-white font-medium">{sub.productName}</td>
                                                    <td className="px-4 py-3 text-slate-400">{new Date(sub.purchaseDate).toLocaleDateString()}</td>
                                                    <td className="px-4 py-3">
                                                        {isEditing ? (
                                                            <input 
                                                                type="date" 
                                                                value={renewDate} 
                                                                onChange={(e) => setRenewDate(e.target.value)}
                                                                className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-white text-xs"
                                                            />
                                                        ) : (
                                                            <span className={isExpired ? 'text-red-400' : 'text-green-400'}>
                                                                {new Date(sub.expiryDate).toLocaleDateString()}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${isExpired ? 'bg-red-900/30 text-red-400' : 'bg-green-900/30 text-green-400'}`}>
                                                            {isExpired ? 'Expired' : 'Active'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <div className="flex justify-end items-center gap-2">
                                                            {isEditing ? (
                                                                <>
                                                                    <button onClick={() => saveExpiry(sub.id)} className="text-green-400 hover:text-green-300">
                                                                        <CheckCircle size={18} />
                                                                    </button>
                                                                    <button onClick={() => setEditingPurchaseId(null)} className="text-red-400 hover:text-red-300">
                                                                        <X size={18} />
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <button onClick={() => handleEditExpiry(sub)} className="text-blue-400 hover:text-blue-300 flex items-center gap-1">
                                                                    <Edit size={14} /> Date
                                                                </button>
                                                            )}
                                                            <div className="w-px h-4 bg-slate-700 mx-1"></div>
                                                            <button 
                                                                onClick={() => sendPaymentReminder(sub)}
                                                                className="text-green-400 hover:text-green-300 flex items-center gap-1 text-xs bg-green-900/10 hover:bg-green-900/20 px-2 py-1 rounded border border-green-900/30"
                                                                title="Send Payment Reminder via WhatsApp"
                                                            >
                                                                <Send size={12} /> Pay
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <div className="mt-6 flex justify-end">
                            <button onClick={() => setSubsModalOpen(false)} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded text-sm font-bold">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'add' && (
                <form onSubmit={handleSubmit} className="space-y-6">
                     <h2 className="text-xl font-bold text-white mb-4">Add New Product</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Name</label>
                            <input name="name" required value={formData.name} onChange={handleInputChange} className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Category</label>
                            <input name="category" required value={formData.category} onChange={handleInputChange} className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Price (₹)</label>
                            <input type="number" name="price" required value={formData.price} onChange={handleInputChange} className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Image</label>
                            <div className="flex items-center gap-2">
                                <label className="cursor-pointer bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm">
                                    <Upload size={16} /> Choose File
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, false)} />
                                </label>
                                {formData.imageUrl && <span className="text-green-400 text-xs">Image Loaded</span>}
                            </div>
                        </div>
                         <div className="col-span-1 md:col-span-2">
                            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                                <Video size={16} className="text-blue-500"/> Installation Video URL (YouTube)
                            </label>
                            <input name="installationVideoUrl" value={formData.installationVideoUrl} onChange={handleInputChange} className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600" placeholder="https://www.youtube.com/watch?v=..." />
                        </div>
                         <div className="col-span-1 md:col-span-2">
                             <label className="flex items-center gap-2 text-sm font-medium text-slate-300 cursor-pointer">
                                 <input type="checkbox" name="isHot" checked={formData.isHot} onChange={handleInputChange} className="w-4 h-4 rounded text-blue-600 bg-slate-800 border-slate-700" />
                                 Mark as Top Product (Hot)
                             </label>
                         </div>
                        <div className="col-span-1 md:col-span-2">
                            <label className="block text-sm font-medium text-slate-300 mb-2">Short Description (Card View)</label>
                            <input name="shortDescription" required value={formData.shortDescription} onChange={handleInputChange} className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600" placeholder="Brief summary for product card..." />
                        </div>
                        <div className="col-span-1 md:col-span-2">
                            <label className="block text-sm font-medium text-slate-300 mb-2">Full Description (Detail Page)</label>
                            <textarea name="description" required rows={4} value={formData.description} onChange={handleInputChange} className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600" placeholder="Detailed product info..." />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Discount Code</label>
                            <input name="discountCode" value={formData.discountCode} onChange={handleInputChange} className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600 border-dashed" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Offer Label</label>
                            <input name="offerDetails" value={formData.offerDetails} onChange={handleInputChange} className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600 border-dashed" />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2 disabled:opacity-50">
                        {loading ? 'Saving...' : <><Save size={20} /> {isEditMode ? 'Update Product' : 'Publish Product'}</>}
                    </button>
                    {isEditMode && <button type="button" onClick={() => { setIsEditMode(false); setFormData(initialProductFormState); }} className="w-full text-slate-400 hover:text-white text-sm">Cancel Edit</button>}
                </form>
            )}

            {activeTab === 'manage' && (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-800">
                        <thead className="bg-slate-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Price</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-slate-900 divide-y divide-slate-800">
                            {products.map(p => (
                                <tr key={p.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white flex items-center gap-3">
                                        <img src={p.imageUrl} alt="" className="h-10 w-10 rounded object-cover bg-slate-800" />
                                        {p.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{formatPrice(p.price)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{p.category}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => handleEdit(p)} className="text-blue-400 hover:text-blue-300 mr-4"><Edit size={18} /></button>
                                        <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-red-300"><Trash2 size={18} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-800">
                        <thead className="bg-slate-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Active Subs</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-slate-900 divide-y divide-slate-800">
                            {usersList.map(u => (
                                <tr key={u.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-white">{u.name}</div>
                                        <div className="text-sm text-slate-400">{u.phoneNumber}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                                        <span className={`px-2 py-1 rounded text-xs ${u.role === 'ADMIN' ? 'bg-blue-900 text-blue-200' : 'bg-slate-800 text-slate-300'}`}>{u.role}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                                        <div className="flex items-center gap-2">
                                            <span>{u.purchases ? u.purchases.length : 0} items</span>
                                            <button 
                                                onClick={() => openSubsModal(u)}
                                                className="text-blue-400 hover:text-blue-300"
                                                title="View Subscriptions"
                                            >
                                                <Eye size={16} />
                                            </button>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button 
                                            onClick={() => openAssignModal(u)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded flex items-center gap-1 ml-auto text-xs shadow"
                                        >
                                            <Gift size={14} /> Assign New
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'blogs' && (
                <div className="space-y-8">
                    {/* Add Blog Form */}
                    <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700">
                         <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><FileText size={20}/> Post New Blog</h3>
                         <form onSubmit={handleBlogSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                                    <input name="title" required value={blogForm.title} onChange={handleBlogChange} className="w-full bg-slate-800 border-slate-700 rounded px-3 py-2 text-white" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Cover Image</label>
                                    <div className="flex items-center gap-2">
                                        <label className="cursor-pointer bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded flex items-center gap-2 text-sm w-full justify-center">
                                            <Upload size={16} /> Upload Image
                                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, true)} />
                                        </label>
                                    </div>
                                    {blogForm.imageUrl && <p className="text-green-400 text-xs mt-1 text-center">Image Ready</p>}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Short Excerpt</label>
                                <input name="excerpt" required value={blogForm.excerpt} onChange={handleBlogChange} className="w-full bg-slate-800 border-slate-700 rounded px-3 py-2 text-white" placeholder="Summary for list view..." />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Full Content</label>
                                <textarea name="content" required rows={5} value={blogForm.content} onChange={handleBlogChange} className="w-full bg-slate-800 border-slate-700 rounded px-3 py-2 text-white" placeholder="Write the full article here..." />
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-bold">Publish Blog</button>
                         </form>
                    </div>

                    {/* Blog List */}
                    <div>
                         <h3 className="text-lg font-bold text-white mb-4">Existing Blogs</h3>
                         {blogs.length === 0 ? <p className="text-slate-500">No blogs found.</p> : (
                             <div className="grid grid-cols-1 gap-4">
                                 {blogs.map(b => (
                                     <div key={b.id} className="flex items-center justify-between bg-slate-800 p-4 rounded-lg border border-slate-700">
                                         <div className="flex items-center gap-4">
                                             <img src={b.imageUrl} alt="" className="w-16 h-12 object-cover rounded bg-slate-900" />
                                             <div>
                                                 <h4 className="font-bold text-white">{b.title}</h4>
                                                 <p className="text-xs text-slate-400">{new Date(b.date).toLocaleDateString()}</p>
                                             </div>
                                         </div>
                                         <button onClick={() => handleDeleteBlog(b.id)} className="text-red-400 hover:text-red-300 p-2"><Trash2 size={18} /></button>
                                     </div>
                                 ))}
                             </div>
                         )}
                    </div>
                </div>
            )}

            {activeTab === 'settings' && (
                <div className="max-w-2xl mx-auto">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Settings size={20}/> Edit Site Content</h2>
                    <form onSubmit={handleSettingsSubmit} className="space-y-6 bg-slate-800/50 p-6 rounded-lg border border-slate-700">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Hero Title</label>
                            <input 
                                value={siteSettings.heroTitle} 
                                onChange={(e) => setSiteSettings({ ...siteSettings, heroTitle: e.target.value })} 
                                className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600"
                                placeholder="e.g. Premium Software Simplified."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Hero Description</label>
                            <textarea 
                                value={siteSettings.heroDescription} 
                                onChange={(e) => setSiteSettings({ ...siteSettings, heroDescription: e.target.value })} 
                                className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-white focus:ring-blue-600"
                                placeholder="e.g. Unlock your potential..."
                                rows={4}
                            />
                        </div>
                        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2 disabled:opacity-50">
                            {loading ? 'Saving...' : <><Save size={20} /> Save Settings</>}
                        </button>
                    </form>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Admin;