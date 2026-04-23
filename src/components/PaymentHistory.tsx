import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion } from 'motion/react';
import { CreditCard, Calendar, Plus, Search, CheckCircle2 } from 'lucide-react';
import { Payment, Tenant } from '../types';
import { format } from 'date-fns';

export default function PaymentHistory() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState('');
  const [amount, setAmount] = useState('');
  const [month, setMonth] = useState(format(new Date(), 'MMMM'));

  useEffect(() => {
    if (!auth.currentUser) return;

    const landlordId = auth.currentUser.uid;
    const pQuery = query(collection(db, 'payments'), where('landlordId', '==', landlordId));
    const tQuery = query(collection(db, 'tenants'), where('landlordId', '==', landlordId));

    const unsubPayments = onSnapshot(pQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Payment[];
      setPayments(list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setLoading(false);
    });

    const unsubTenants = onSnapshot(tQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Tenant[];
      setTenants(list);
    });

    return () => {
      unsubPayments();
      unsubTenants();
    };
  }, []);

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !selectedTenant || !amount) return;

    try {
      await addDoc(collection(db, 'payments'), {
        tenantId: selectedTenant,
        landlordId: auth.currentUser.uid,
        amount: Number(amount),
        date: new Date().toISOString(),
        month,
        year: new Date().getFullYear(),
        status: 'paid'
      });
      setShowAdd(false);
      setSelectedTenant('');
      setAmount('');
    } catch (err) {
      console.error('Error adding payment:', err);
    }
  };

  const getTenantName = (id: string) => tenants.find(t => t.id === id)?.name || 'Unknown Tenant';

  if (loading) return <div className="p-8">Loading payments...</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-stone-900">Payment History</h1>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Record Payment
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-wider">Tenant</th>
                <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-wider">Month</th>
                <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {payments.map(payment => (
                <tr key={payment.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-stone-900">{getTenantName(payment.tenantId)}</p>
                  </td>
                  <td className="px-6 py-4 text-stone-600">{payment.month} {payment.year}</td>
                  <td className="px-6 py-4 font-bold text-emerald-600">₹{payment.amount}</td>
                  <td className="px-6 py-4 text-stone-500 text-sm">
                    {format(new Date(payment.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-3 h-3" />
                      Paid
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {payments.length === 0 && (
          <div className="text-center py-20">
            <p className="text-stone-500">No payment records found.</p>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6"
          >
            <h2 className="text-xl font-bold text-stone-900 mb-6">Record New Payment</h2>
            <form onSubmit={handleAddPayment} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Select Tenant</label>
                <select
                  required
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={selectedTenant}
                  onChange={e => {
                    setSelectedTenant(e.target.value);
                    const tenant = tenants.find(t => t.id === e.target.value);
                    if (tenant) setAmount(tenant.rentAmount.toString());
                  }}
                >
                  <option value="">Choose a tenant...</option>
                  {tenants.map(t => (
                    <option key={t.id} value={t.id}>{t.name} (Room {t.roomNumber})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Amount (₹)</label>
                <input
                  type="number"
                  required
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">For Month</label>
                <select
                  required
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={month}
                  onChange={e => setMonth(e.target.value)}
                >
                  {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="pt-6 flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 px-4 py-3 bg-stone-100 text-stone-600 rounded-xl font-bold hover:bg-stone-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
                >
                  Save Payment
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
