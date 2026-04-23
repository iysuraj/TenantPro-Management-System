import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { User, Phone, Home, Trash2, Edit, Plus, Search } from 'lucide-react';
import { Tenant } from '../types';

interface TenantListProps {
  onEdit: (tenant: Tenant) => void;
  onAdd: () => void;
}

export default function TenantList({ onEdit, onAdd }: TenantListProps) {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'tenants'),
      where('landlordId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Tenant[];
      setTenants(list);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this tenant?')) {
      try {
        await deleteDoc(doc(db, 'tenants', id));
      } catch (err) {
        console.error('Error deleting tenant:', err);
      }
    }
  };

  const filteredTenants = tenants.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.roomNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-8">Loading tenants...</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-stone-900">Tenants</h1>
        <button 
          onClick={onAdd}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Tenant
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 text-stone-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search by name or room number..."
          className="w-full pl-10 pr-4 py-3 bg-white border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredTenants.map(tenant => (
            <motion.div
              key={tenant.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 hover:border-emerald-200 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="bg-stone-100 p-3 rounded-xl">
                  <User className="text-stone-600 w-6 h-6" />
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => onEdit(tenant)}
                    className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleDelete(tenant.id)}
                    className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-bold text-stone-900">{tenant.name}</h3>
                <div className="flex items-center gap-2 text-stone-500 text-sm">
                  <Home className="w-4 h-4" />
                  <span>Room {tenant.roomNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-stone-500 text-sm">
                  <Phone className="w-4 h-4" />
                  <span>{tenant.phone}</span>
                </div>
                <div className="pt-4 border-t border-stone-100 flex justify-between items-center">
                  <div>
                    <p className="text-[10px] text-stone-400 uppercase tracking-wider">Monthly Rent</p>
                    <p className="text-emerald-600 font-bold">₹{tenant.rentAmount}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-stone-400 uppercase tracking-wider">Deposit</p>
                    <p className="text-stone-900 font-bold">₹{tenant.deposit}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredTenants.length === 0 && (
        <div className="text-center py-20 bg-stone-50 rounded-2xl border-2 border-dashed border-stone-200">
          <p className="text-stone-500">No tenants found.</p>
        </div>
      )}
    </div>
  );
}
