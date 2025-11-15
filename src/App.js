import React, { useState, useEffect } from 'react';
import { AppProvider } from './contexts/AppContext';
import { DatabaseProvider, useDatabase } from './contexts/DatabaseContext';
import Sidebar from './components/Layout/Sidebar';
import TopBar from './components/Layout/TopBar';
import LoadingScreen from './components/Layout/LoadingScreen';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Dashboard from './components/Dashboard/Dashboard';
import QuotationForm from './components/Quotation/QuotationForm';
import QuotationHistory from './components/Quotation/QuotationHistory';
import InventoryList from './components/Inventory/InventoryList';
import CustomerList from './components/Customers/CustomerList';
import PaymentLinks from './components/Payment/PaymentLinks';
import Settings from './components/Settings/Settings';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import './App.css';

function AppContent() {
  const { isAuthenticated, isLoading, userProfile, signOut } = useDatabase();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [globalSearch, setGlobalSearch] = useState('');
  const [editingQuotation, setEditingQuotation] = useState(null);

  useKeyboardShortcuts(setActiveTab);

  const handleLogin = () => {
    setAuthMode('login');
  };

  const handleSignup = () => {
    setAuthMode('login'); // Switch to login after successful signup
  };

  const handleShowSignup = () => {
    setAuthMode('signup');
  };

  const handleShowLogin = () => {
    setAuthMode('login');
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleEditQuotation = (quotation) => {
    setEditingQuotation(quotation);
    setActiveTab('quotation');
  };

  const handleSaveQuotation = (savedQuotation) => {
    setEditingQuotation(null);
    setActiveTab('quotations');
  };

  const renderContent = () => {
    if (isLoading) {
      return <LoadingScreen />;
    }

    if (!isAuthenticated) {
      return authMode === 'login' ? (
        <Login onLogin={handleLogin} onShowSignup={handleShowSignup} />
      ) : (
        <Signup onSignup={handleSignup} onShowLogin={handleShowLogin} />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'quotation':
        return (
          <QuotationForm
            quotationToEdit={editingQuotation}
            onSave={handleSaveQuotation}
            companyInfo={userProfile}
          />
        );
      case 'quotations':
        return <QuotationHistory onEditQuotation={handleEditQuotation} />;
      case 'inventory':
        return <InventoryList />;
      case 'customers':
        return <CustomerList />;
      case 'payment':
        return <PaymentLinks />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return renderContent();
  }

  return (
    <div className="h-screen flex bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar
          activeTab={activeTab}
          globalSearch={globalSearch}
          setGlobalSearch={setGlobalSearch}
          onNewQuotation={() => {
            setEditingQuotation(null);
            setActiveTab('quotation');
          }}
          onLogout={handleLogout}
        />

        <main className="flex-1 overflow-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <DatabaseProvider>
        <AppContent />
      </DatabaseProvider>
    </AppProvider>
  );
}

export default App;
