import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiService } from '../services/api';
import { User, Purchase } from '../types';
import { User as UserIcon, Calendar, Clock, Package } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchUserData();
  }, [user]);

  const fetchUserData = async () => {
    setLoading(true);
    // Fetch fresh data including purchases
    const response = await ApiService.request<User[]>('getUsers', { _t: Date.now() });
    if (response.success && response.data) {
      const foundUser = response.data.find(u => u.id === user?.id);
      if (foundUser) setUserData(foundUser);
    }
    setLoading(false);
  };

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-[#05060b] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Profile Header */}
        <div className="glass-card rounded-3xl p-8 mb-8 shadow-2xl flex items-center gap-6">
          <div className="bg-cyan-500/10 border border-cyan-400/20 p-4 rounded-2xl text-cyan-300">
            <UserIcon size={44} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">{userData?.name || user.name}</h1>
            <p className="text-slate-400">{userData?.phoneNumber || user.phoneNumber}</p>
            <span className="inline-block mt-2 px-3 py-1 bg-cyan-500/10 text-cyan-300 rounded-full text-xs font-semibold border border-cyan-400/20">
              {user.role}
            </span>
          </div>
        </div>

        {/* Subscriptions */}
        <div className="glass-card rounded-3xl p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2.5">
            <Package className="text-cyan-400" />
            My Subscriptions / Purchases
          </h2>

          {loading ? (
             <div className="text-slate-500">Loading...</div>
          ) : !userData?.purchases || userData.purchases.length === 0 ? (
             <div className="text-center py-10 text-slate-500 bg-white/[0.02] rounded-2xl border border-dashed border-white/10">
               <p>No active subscriptions found.</p>
               <p className="text-sm mt-2">Purchased items will appear here after admin approval.</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {userData.purchases.map((purchase) => {
                 const isExpired = new Date(purchase.expiryDate) < new Date();
                 return (
                  <div key={purchase.id} className={`p-6 rounded-2xl border ${isExpired ? 'bg-rose-950/10 border-rose-500/25' : 'bg-white/[0.03] border-white/10'} flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
                    <div>
                      <h3 className="text-xl font-bold text-white">{purchase.productName}</h3>
                      <p className="text-slate-400 text-sm">Purchase ID: {purchase.id}</p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-6">
                      <div className="flex items-center gap-2 text-slate-300">
                         <Calendar size={18} className="text-blue-500" />
                         <div>
                            <span className="text-xs text-slate-500 block">Purchased On</span>
                            <span className="font-medium">{new Date(purchase.purchaseDate).toLocaleDateString()}</span>
                         </div>
                      </div>

                      <div className="flex items-center gap-2 text-slate-300">
                         <Clock size={18} className={isExpired ? "text-red-500" : "text-green-500"} />
                         <div>
                            <span className="text-xs text-slate-500 block">Expires On</span>
                            <span className={`font-medium ${isExpired ? 'text-red-400' : 'text-green-400'}`}>
                                {new Date(purchase.expiryDate).toLocaleDateString()}
                            </span>
                         </div>
                      </div>
                      
                      {isExpired && (
                         <div className="px-3 py-1 bg-red-900/20 text-red-500 rounded text-sm font-bold border border-red-900/50 self-center">
                            EXPIRED
                         </div>
                      )}
                      {!isExpired && (
                         <div className="px-3 py-1 bg-green-900/20 text-green-500 rounded text-sm font-bold border border-green-900/50 self-center">
                            ACTIVE
                         </div>
                      )}
                    </div>
                  </div>
                 );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Profile;