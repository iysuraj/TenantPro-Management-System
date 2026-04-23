import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion } from 'motion/react';
import { Users, DollarSign, TrendingUp, Bell } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalTenants: 0,
    totalRentCollected: 0,
    pendingRent: 0,
  });
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const landlordId = auth.currentUser.uid;
    const tenantsQuery = query(collection(db, 'tenants'), where('landlordId', '==', landlordId));
    const paymentsQuery = query(collection(db, 'payments'), where('landlordId', '==', landlordId));

    const unsubTenants = onSnapshot(tenantsQuery, (snapshot) => {
      const tenantsCount = snapshot.size;
      setStats(prev => ({ ...prev, totalTenants: tenantsCount }));
      
      // Check for rent reminders (e.g., tenants who haven't paid this month)
      const currentMonth = format(new Date(), 'MMMM');
      const currentYear = new Date().getFullYear();
      
      const checkReminders = async () => {
        const remindersList = [];
        for (const tenantDoc of snapshot.docs) {
          const tenant = tenantDoc.data();
          const pQuery = query(
            collection(db, 'payments'),
            where('tenantId', '==', tenantDoc.id),
            where('month', '==', currentMonth),
            where('year', '==', currentYear)
          );
          const pSnapshot = await getDocs(pQuery);
          if (pSnapshot.empty) {
            remindersList.push({
              id: tenantDoc.id,
              name: tenant.name,
              room: tenant.roomNumber,
              amount: tenant.rentAmount
            });
          }
        }
        setReminders(remindersList);
      };
      checkReminders();
    });

    const unsubPayments = onSnapshot(paymentsQuery, (snapshot) => {
      const total = snapshot.docs.reduce((sum, doc) => sum + (doc.data().amount || 0), 0);
      setStats(prev => ({ ...prev, totalRentCollected: total }));
      setLoading(false);
    });

    return () => {
      unsubTenants();
      unsubPayments();
    };
  }, []);

  if (loading) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="p-6 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
        <div className="text-stone-500 text-sm">{format(new Date(), 'EEEE, MMMM do')}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 flex items-center gap-4"
        >
          <div className="bg-emerald-100 p-3 rounded-xl">
            <Users className="text-emerald-600 w-6 h-6" />
          </div>
          <div>
            <p className="text-stone-500 text-sm">Total Tenants</p>
            <p className="text-2xl font-bold text-stone-900">{stats.totalTenants}</p>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 flex items-center gap-4"
        >
          <div className="bg-blue-100 p-3 rounded-xl">
            <DollarSign className="text-blue-600 w-6 h-6" />
          </div>
          <div>
            <p className="text-stone-500 text-sm">Total Rent Collected</p>
            <p className="text-2xl font-bold text-stone-900">₹{stats.totalRentCollected.toLocaleString()}</p>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 flex items-center gap-4"
        >
          <div className="bg-amber-100 p-3 rounded-xl">
            <TrendingUp className="text-amber-600 w-6 h-6" />
          </div>
          <div>
            <p className="text-stone-500 text-sm">Pending Reminders</p>
            <p className="text-2xl font-bold text-stone-900">{reminders.length}</p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <div className="flex items-center gap-2 mb-6">
            <Bell className="text-amber-500 w-5 h-5" />
            <h2 className="text-lg font-bold text-stone-900">Rent Reminders</h2>
          </div>
          {reminders.length === 0 ? (
            <p className="text-stone-500 text-center py-8">All rents are up to date!</p>
          ) : (
            <div className="space-y-4">
              {reminders.map(reminder => (
                <div key={reminder.id} className="flex justify-between items-center p-4 bg-stone-50 rounded-xl border border-stone-100">
                  <div>
                    <p className="font-semibold text-stone-900">{reminder.name}</p>
                    <p className="text-xs text-stone-500">Room {reminder.room}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-amber-600 font-bold">₹{reminder.amount}</p>
                    <p className="text-[10px] text-stone-400 uppercase tracking-wider">Pending</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <h2 className="text-lg font-bold text-stone-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <button className="p-4 bg-emerald-50 text-emerald-700 rounded-xl font-medium hover:bg-emerald-100 transition-colors">
              Add New Tenant
            </button>
            <button className="p-4 bg-blue-50 text-blue-700 rounded-xl font-medium hover:bg-blue-100 transition-colors">
              Record Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
