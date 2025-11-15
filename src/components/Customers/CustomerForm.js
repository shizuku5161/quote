import React, { useState, useEffect } from 'react';
import { X, Upload, ExternalLink } from 'lucide-react';
import { useDatabase } from '../../contexts/DatabaseContext';

function CustomerForm({ customer, onSave, onClose }) {
  const { saveCustomer } = useDatabase();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    gst: '',
    logo: '',
    notes: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (customer) {
      setFormData({
        name: customer.name || '',
        phone: customer.phone || '',
        address: customer.address || '',
        gst: customer.gst || '',
        logo: customer.logo || '',
        notes: customer.notes || ''
      });
    }
  }, [customer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Please fill in customer name and phone');
      return;
    }

    setIsLoading(true);
    try {
      await saveCustomer(formData);
      onSave();
    } catch (error) {
      console.error('Error saving customer:', error);
      alert('Error saving customer');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const openGSTPortal = () => {
    if (formData.gst) {
      window.open(`https://services.gst.gov.in/services/searchtp`, '_blank');
    } else {
      alert('Please enter GSTIN first');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-xl font-semibold text-gray-800">
            {customer ? 'Edit Customer' : 'Add New Customer'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-800 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="form-input"
                  placeholder="Enter customer name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="form-input"
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className="form-input"
                  rows={3}
                  placeholder="Enter customer address"
                />
              </div>
            </div>
          </div>

          {/* GST Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-800 mb-4">GST Information</h3>
            <div className="flex space-x-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  GSTIN
                </label>
                <input
                  type="text"
                  value={formData.gst}
                  onChange={(e) => handleChange('gst', e.target.value)}
                  className="form-input"
                  placeholder="Enter GSTIN (optional)"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={openGSTPortal}
                  className="btn-secondary flex items-center space-x-2 whitespace-nowrap"
                >
                  <ExternalLink size={16} />
                  <span>GST Portal</span>
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Click "GST Portal" to verify GSTIN details (opens in new tab)
            </p>
          </div>

          {/* Customer Logo */}
          <div>
            <h3 className="text-lg font-medium text-gray-800 mb-4">Customer Logo</h3>
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={formData.logo}
                  onChange={(e) => handleChange('logo', e.target.value)}
                  className="form-input"
                  placeholder="https://example.com/logo.png"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  className="btn-secondary flex items-center space-x-2"
                >
                  <Upload size={16} />
                  <span>Upload</span>
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Add customer logo URL for quotation PDFs
            </p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="form-input"
              rows={3}
              placeholder="Additional notes about the customer..."
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading ? 'Saving...' : (customer ? 'Update Customer' : 'Save Customer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CustomerForm;
