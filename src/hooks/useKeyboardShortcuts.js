import { useEffect } from 'react';

export function useKeyboardShortcuts(setActiveTab) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case 'n':
            event.preventDefault();
            setActiveTab('quotation');
            break;
          case 's':
            event.preventDefault();
            // Trigger save
            break;
          case 'p':
            event.preventDefault();
            // Trigger PDF export
            break;
          case '1':
            event.preventDefault();
            setActiveTab('dashboard');
            break;
          case '2':
            event.preventDefault();
            setActiveTab('customers');
            break;
          case 'i':
            event.preventDefault();
            setActiveTab('inventory');
            break;
          case 'q':
            if (process.env.NODE_ENV === 'development') {
              event.preventDefault();
              window.close();
            }
            break;
          default:
            break;
        }
      }

      if (event.key === 'F2') {
        event.preventDefault();
        setActiveTab('settings');
      }
    };

    // Listen for menu events from main process
    const handleMenuEvent = (event, action) => {
      switch (action) {
        case 'new-quotation':
          setActiveTab('quotation');
          break;
        case 'dashboard':
          setActiveTab('dashboard');
          break;
        case 'inventory':
          setActiveTab('inventory');
          break;
        case 'customers':
          setActiveTab('customers');
          break;
        case 'settings':
          setActiveTab('settings');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    if (window.electronAPI) {
      window.electronAPI.onNewQuotation(() => setActiveTab('quotation'));
      window.electronAPI.onDashboard(() => setActiveTab('dashboard'));
      window.electronAPI.onInventory(() => setActiveTab('inventory'));
      window.electronAPI.onCustomers(() => setActiveTab('customers'));
      window.electronAPI.onSettings(() => setActiveTab('settings'));
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);

      if (window.electronAPI) {
        window.electronAPI.removeAllListeners('menu-new-quotation');
        window.electronAPI.removeAllListeners('menu-dashboard');
        window.electronAPI.removeAllListeners('menu-inventory');
        window.electronAPI.removeAllListeners('menu-customers');
        window.electronAPI.removeAllListeners('menu-settings');
      }
    };
  }, [setActiveTab]);
}
