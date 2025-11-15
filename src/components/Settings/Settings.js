import React, { useState, useEffect } from 'react';
import { Save, Building, FileText, Package, CreditCard, Database } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

function Settings() {
  const { companyInfo, settings, setCompanyInfo, setSettings } = useApp();
  const [localCompanyInfo, setLocalCompanyInfo] = useState(companyInfo);
  const [localSettings, setLocalSettings] = useState(settings);
  const [activeTab, setActiveTab] = useState('company');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setLocalCompanyInfo(companyInfo);
    setLocalSettings(settings);
  }, [companyInfo, settings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      setCompanyInfo(localCompanyInfo);
      setSettings(localSettings);
      // Here you would typically save to database
      setTimeout(() => {
        setIsSaving(false);
        alert('Settings saved successfully!');
      }, 1000);
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings');
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'company', label: 'Company', icon: Building },
    { id: 'quotation', label: 'Quotation', icon: FileText },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'data', label: 'Data & Sync', icon: Database }
  ];

  const renderCompanySettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Company Name
          </label>
          <input
            type="text"
            value={localCompanyInfo.name}
            onChange={(e) => setLocalCompanyInfo(prev => ({ ...prev, name: e.target.value }))}
            className="form-input"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            value={localCompanyInfo.phone}
            onChange={(e) => setLocalCompanyInfo(prev => ({ ...prev, phone: e.target.value }))}
            className="form-input"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Address
          </label>
          <textarea
            value={localCompanyInfo.address}
            onChange={(e) => setLocalCompanyInfo(prev => ({ ...prev, address: e.target.value }))}
            className="form-input"
            rows={3}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            value={localCompanyInfo.email}
            onChange={(e) => setLocalCompanyInfo(prev => ({ ...prev, email: e.target.value }))}
            className="form-input"
          />
        </div>
      </div>
    </div>
  );

  const renderQuotationSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Quotation Prefix
          </label>
          <input
            type="text"
            value={localSettings.quotationPrefix}
            onChange={(e) => setLocalSettings(prev => ({ ...prev, quotationPrefix: e.target.value }))}
            className="form-input"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Next Quotation Number
          </label>
          <input
            type="number"
            value={localSettings.nextQuotationNumber}
            onChange={(e) => setLocalSettings(prev => ({ ...prev, nextQuotationNumber: parseInt(e.target.value) }))}
            className="form-input"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Minimum Square Feet
          </label>
          <input
            type="number"
            step="0.1"
            value={localSettings.minimumSqft}
            onChange={(e) => setLocalSettings(prev => ({ ...prev, minimumSqft: parseFloat(e.target.value) }))}
            className="form-input"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Quotation Validity (Days)
          </label>
          <input
            type="number"
            value={7}
            readOnly
            className="form-input bg-gray-50"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Terms & Conditions
        </label>
        <textarea
          value={localSettings.termsConditions}
          onChange={(e) => setLocalSettings(prev => ({ ...prev, termsConditions: e.target.value }))}
          className="form-input"
          rows={6}
          placeholder="Enter your standard terms and conditions..."
        />
      </div>
    </div>
  );

  const renderInventorySettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Low Stock Threshold
          </label>
          <input
            type="number"
            value={localSettings.lowStockThreshold}
            onChange={(e) => setLocalSettings(prev => ({ ...prev, lowStockThreshold: parseInt(e.target.value) }))}
            className="form-input"
          />
          <p className="text-sm text-gray-500 mt-1">
            Show warning when stock falls below this level
          </p>
        </div>
      </div>
    </div>
  );

  const renderPaymentSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Default UPI ID
          </label>
          <input
            type="text"
            placeholder="yourname@upi"
            className="form-input"
          />
          <p className="text-sm text-gray-500 mt-1">
            Used for generating payment QR codes
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Note
          </label>
          <input
            type="text"
            placeholder="Payment for Decor Drapes Instyle"
            className="form-input"
          />
        </div>
      </div>
    </div>
  );

  const renderDataSettings = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-800 mb-2">Data Management</h4>
        <p className="text-blue-700 text-sm">
          Your data is automatically synced between local storage and cloud backup.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-gray-400 transition-colors">
          <Database className="mx-auto mb-2 text-gray-400" size={24} />
          <p className="font-medium text-gray-700">Export Data</p>
          <p className="text-sm text-gray-500">Download backup</p>
        </button>

        <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-gray-400 transition-colors">
          <Database className="mx-auto mb-2 text-gray-400" size={24} />
          <p className="font-medium text-gray-700">Import Data</p>
          <p className="text-sm text-gray-500">Restore from backup</p>
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'company': return renderCompanySettings();
      case 'quotation': return renderQuotationSettings();
      case 'inventory': return renderInventorySettings();
      case 'payment': return renderPaymentSettings();
      case 'data': return renderDataSettings();
      default: return renderCompanySettings();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
          <p className="text-gray-600">Configure your application preferences</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="btn-primary flex items-center space-x-2"
        >
          <Save size={20} />
          <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-600 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="card">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
