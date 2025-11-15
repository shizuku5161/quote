import React, { useState } from 'react';
import { Plus, Search, User, Phone, MapPin, FileText } from 'lucide-react';
import { useDatabase } from '../../contexts/DatabaseContext';
import CustomerForm from './CustomerForm';

function CustomerList() {
  const { customers, quotations } = useDatabase();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Customer Management</h2>
          <p className="text-gray-600">Manage your customer database and information</p>
        </div>
        <button
          onClick={handleNewCustomer}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Search */}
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

      {/* Customers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map((customer) => (
          <div
            key={customer.id}
            className="card-hover fade-in"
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
            {searchTerm ? 'Try changing your search terms' : 'Start by adding your first customer'}
          </p>
        </div>
      )}

      {/* Customer Form Modal */}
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
