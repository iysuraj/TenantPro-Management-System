import React, { useState, Component, ReactNode } from 'react';
import { useAuth } from './hooks/useAuth';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import TenantList from './components/TenantList';
import TenantForm from './components/TenantForm';
import PaymentHistory from './components/PaymentHistory';
import { Tenant } from './types';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean, error: any }> {
  state: { hasError: boolean, error: any };
  props: { children: ReactNode };

  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
    this.props = props;
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-red-50 p-6">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md border border-red-100">
            <h2 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h2>
            <p className="text-stone-600 mb-6">
              An unexpected error occurred. Please try refreshing the page.
            </p>
            <pre className="bg-stone-50 p-4 rounded-xl text-xs overflow-auto max-h-40 text-stone-500 mb-6">
              {this.state.error?.message || JSON.stringify(this.state.error)}
            </pre>
            <button 
              onClick={() => window.location.reload()}
              className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [showTenantForm, setShowTenantForm] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-stone-500 font-medium animate-pulse">Initializing TenantPro...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <ErrorBoundary>
        <Auth />
      </ErrorBoundary>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'tenants':
        return (
          <TenantList 
            onEdit={(tenant) => {
              setEditingTenant(tenant);
              setShowTenantForm(true);
            }} 
            onAdd={() => {
              setEditingTenant(null);
              setShowTenantForm(true);
            }}
          />
        );
      case 'payments':
        return <PaymentHistory />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ErrorBoundary>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {renderContent()}
        {showTenantForm && (
          <TenantForm 
            tenant={editingTenant} 
            onClose={() => {
              setShowTenantForm(false);
              setEditingTenant(null);
            }} 
          />
        )}
      </Layout>
    </ErrorBoundary>
  );
}
