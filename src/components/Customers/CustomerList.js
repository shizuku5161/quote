import React, { useState } from 'react';
import { Plus, Search, User, Phone, MapPin, FileText, Upload, Download } from 'lucide-react';
import { useDatabase } from '../../contexts/DatabaseContext';
import Papa from 'papaparse';
import CustomerForm from './CustomerForm';

function CustomerList() {
  const { customers, quotations, deleteCustomer, importCustomers } = useDatabase();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isImporting, setIsImporting] = useState(false);

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
  );

  const getCustomerQuotationCount = (customerId) => {
    return quotations.filter(quote => quote.customer?.id === customerId).length;
  };

  const getLastQuotationDate = (customerId) => {
    const customerQuotations = quotations
      .filter(quote => quote.customer?.id === customerId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    return customerQuotations.length > 0
      ? new Date(customerQuotations[0].date).toLocaleDateString()
      : 'Never';
  };

  const handleEditCustomer = (customer) => {
    setSelectedCustomer(customer);
    setShowCustomerForm(true);
  };

  const handleNewCustomer = () => {
    setSelectedCustomer(null);
    setShowCustomerForm(true);
  };

  const handleFormClose = () => {
    setShowCustomerForm(false);
    setSelectedCustomer(null);
  };

  const handleDeleteCustomer = async (customerId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await deleteCustomer(customerId);
      } catch (error) {
        alert('Error deleting customer: ' + error.message);
      }
    }
  };

  const handleImportCSV = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsImporting(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const customersData = results.data.map(row => ({
            name: row.name || row.Name || '',
            phone: row.phone || row.Phone || '',
            email: row.email || row.Email || '',
            address: row.address || row.Address || '',
            gst: row.gst || row.GST || '',
            city: row.city || row.City || '',
            state: row.state || row.State || ''
          })).filter(c => c.name); // Filter out empty rows

          if (customersData.length === 0) {
            alert('No valid customer data found in CSV');
            setIsImporting(false);
            return;
          }

          await importCustomers(customersData);
          alert(`Successfully imported ${customersData.length} customers`);
          event.target.value = '';
        } catch (error) {
          alert('Error importing customers: ' + error.message);
        } finally {
          setIsImporting(false);
        }
      },
      error: (error) => {
        alert('Error parsing CSV: ' + error.message);
        setIsImporting(false);
      }
    });
  };

  const handleExportCSV = () => {
    const csv = Papa.unparse(customers.map(c => ({
      name: c.name,
      phone: c.phone,
      email: c.email || '',
      address: c.address || '',
      gst: c.gst || '',
      city: c.city || '',
      state: c.state || ''
    })));

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Customer Management</h2>
          <p className="text-gray-600">Manage your customer database and information</p>
        </div>
        <div className="flex items-center space-x-3">
          <label className="btn-secondary flex items-center space-x-2 cursor-pointer">
            <Upload size={20} />
            <span>Import CSV</span>
            <input
              type="file"
              accept=".csv"
              onChange={handleImportCSV}
              disabled={isImporting}
              className="hidden"
            />
          </label>
          <button
            onClick={handleExportCSV}
            disabled={customers.length === 0}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download size={20} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleNewCustomer}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search customers by name or phone..."
          className="form-input pl-10"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map((customer) => (
          <div
            key={customer.id}
            className="card-hover fade-in cursor-pointer"
            onClick={() => handleEditCustomer(customer)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <User className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{customer.name}</h3>
                  <p className="text-sm text-gray-500">
                    {getCustomerQuotationCount(customer.id)} quotations
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Phone size={16} />
                <span>{customer.phone}</span>
              </div>

              {customer.address && (
                <div className="flex items-start space-x-2 text-sm text-gray-600">
                  <MapPin size={16} className="mt-0.5" />
                  <span className="flex-1">{customer.address}</span>
                </div>
              )}

              {customer.gst && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <FileText size={16} />
                  <span>GST: {customer.gst}</span>
                </div>
              )}

              <div className="pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  Last quotation: {getLastQuotationDate(customer.id)}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <button
                onClick={(e) => handleDeleteCustomer(customer.id, e)}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredCustomers.length === 0 && (
        <div className="text-center py-12">
          <User size={48} className="mx-auto mb-4 text-gray-400" />
          <p className="text-gray-500 text-lg">
            {searchTerm ? 'No customers found' : 'No customers yet'}
          </p>
          <p className="text-gray-400">
            {searchTerm ? 'Try changing your search terms' : 'Start by adding your first customer or import from CSV'}
          </p>
        </div>
      )}

      {showCustomerForm && (
        <CustomerForm
          customer={selectedCustomer}
          onSave={handleFormClose}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
}

export default CustomerList;
