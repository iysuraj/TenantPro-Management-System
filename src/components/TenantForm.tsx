import React, { useState, useEffect } from 'react';
import { addDoc, collection, updateDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion } from 'motion/react';
import { X, Save, User, Phone, Home, CreditCard, ShieldCheck } from 'lucide-react';
import { Tenant } from '../types';

interface TenantFormProps {
  tenant?: Tenant | null;
  onClose: () => void;
}

export default function TenantForm({ tenant, onClose }: TenantFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    roomNumber: '',
    rentAmount: '',
    deposit: '',
    idProof: '',
    status: 'active' as const,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tenant) {
      setFormData({
        name: tenant.name,
        phone: tenant.phone,
        roomNumber: tenant.roomNumber,
        rentAmount: tenant.rentAmount.toString(),
        deposit: tenant.deposit.toString(),
        idProof: tenant.idProof,
        status: tenant.status,
      });
    }
  }, [tenant]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      const data = {
        ...formData,
        rentAmount: Number(formData.rentAmount),
        deposit: Number(formData.deposit),
        landlordId: auth.currentUser.uid,
        updatedAt: new Date().toISOString(),
      };

      if (tenant) {
        await updateDoc(doc(db, 'tenants', tenant.id), data);
      } else {
        await addDoc(collection(db, 'tenants'), {
          ...data,
          createdAt: new Date().toISOString(),
        });
      }
      onClose();
    } catch (err) {
      console.error('Error saving tenant:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
          <h2 className="text-xl font-bold text-stone-900">
            {tenant ? 'Edit Tenant' : 'Add New Tenant'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-stone-200 rounded-lg transition-colors">
            <X className="w-5 h-5 text-stone-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 text-stone-400 w-4 h-4" />
                <input
                  type="text"
                  required
                  className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 text-stone-400 w-4 h-4" />
                <input
                  type="tel"
                  required
                  className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Room Number</label>
              <div className="relative">
                <Home className="absolute left-3 top-3 text-stone-400 w-4 h-4" />
                <input
                  type="text"
                  required
                  className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.roomNumber}
                  onChange={e => setFormData({ ...formData, roomNumber: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Monthly Rent (₹)</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-3 text-stone-400 w-4 h-4" />
                <input
                  type="number"
                  required
                  className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.rentAmount}
                  onChange={e => setFormData({ ...formData, rentAmount: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Deposit Amount (₹)</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-3 text-stone-400 w-4 h-4" />
                <input
                  type="number"
                  required
                  className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.deposit}
                  onChange={e => setFormData({ ...formData, deposit: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">ID Proof Number</label>
              <div className="relative">
                <ShieldCheck className="absolute left-3 top-3 text-stone-400 w-4 h-4" />
                <input
                  type="text"
                  className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.idProof}
                  onChange={e => setFormData({ ...formData, idProof: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="pt-6 flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-stone-100 text-stone-600 rounded-xl font-bold hover:bg-stone-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Saving...' : 'Save Tenant'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
