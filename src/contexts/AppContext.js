import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [companyInfo, setCompanyInfo] = useState({
    name: 'Decor Drapes Instyle',
    address: '123 Business Street, City, State - 560001',
    phone: '+91 9876543210',
    email: 'info@decondrapesinstyle.com',
    logo: null
  });

  const [settings, setSettings] = useState({
    minimumSqft: 15,
    quotationPrefix: 'DDI-Q-',
    nextQuotationNumber: 1,
    termsConditions: `1. Quotation valid for 7 days
2. Installation charges extra
3. Transportation charges extra
4. No cancellation after confirmation
5. Warranty as per product specifications`,
    lowStockThreshold: 10,
    gstRates: [5, 12, 18, 28]
  });

  const [syncStatus, setSyncStatus] = useState('online');
  const [isLoading, setIsLoading] = useState(false);

  // Load settings from database on app start
  useEffect(() => {
    const loadSettings = async () => {
      // This will be implemented with the database context
    };
    loadSettings();
  }, []);

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const updateCompanyInfo = (newInfo) => {
    setCompanyInfo(prev => ({ ...prev, ...newInfo }));
  };

  const value = {
    companyInfo,
    setCompanyInfo: updateCompanyInfo,
    settings,
    setSettings: updateSettings,
    syncStatus,
    setSyncStatus,
    isLoading,
    setIsLoading
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
