import React, { useState, useEffect } from 'react';
import { Save, Download, Plus, Trash2, User, ChevronDown } from 'lucide-react';
import { useDatabase } from '../../contexts/DatabaseContext';
import { calculator } from '../../utils/calculations';
import { pdfGenerator } from '../../utils/pdfGenerator';
import ProductTable from './ProductTable';
import AddOnsModal from './AddOnsModal';

const initialCustomerState = {
  name: '',
  phone: '',
  address: '',
  gst: '',
  logo: ''
};

const initialProductState = {
  particulars: '',
  width: '',
  height: '',
  widthUnit: 'm',
  heightUnit: 'm',
  qty: 1,
  add6Inch: false,
  unit: 'sqft',
  rate: '',
  addons: []
};

function QuotationForm({ quotationToEdit = null, onSave: externalOnSave, companyInfo }) {
  const { saveQuotation, updateQuotation, customers } = useDatabase();

  const [customer, setCustomer] = useState(initialCustomerState);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [products, setProducts] = useState([{ ...initialProductState }]);
  const [showAddOnsModal, setShowAddOnsModal] = useState(false);
  const [currentProductIndex, setCurrentProductIndex] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const totals = calculator.calculateTotals(products);

  // Load quotation data if editing
  useEffect(() => {
    if (quotationToEdit) {
      setCustomer(quotationToEdit.customer || initialCustomerState);
      setProducts(quotationToEdit.items || [initialProductState]);
    }
  }, [quotationToEdit]);

  const handleCustomerChange = (field, value) => {
    setCustomer(prev => ({ ...prev, [field]: value }));
    setSelectedCustomerId(''); // Clear selected customer when manually editing
  };

  const handleSelectCustomer = (customer) => {
    setCustomer({
      name: customer.name,
      phone: customer.phone,
      address: customer.address || '',
      gst: customer.gst || '',
      logo: customer.logo || ''
    });
    setSelectedCustomerId(customer.id);
    setShowCustomerDropdown(false);
  };

  const handleProductChange = (index, field, value) => {
    setProducts(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };

      // Auto-calculate sqft when dimensions change
      if (['width', 'height', 'widthUnit', 'heightUnit', 'qty', 'add6Inch'].includes(field)) {
        const { width, height, widthUnit, heightUnit, qty, add6Inch } = updated[index];
        if (width && height) {
          // Convert to meters for calculation
          const widthInMeters = calculator.convertToMeters(parseFloat(width), widthUnit);
          const heightInMeters = calculator.convertToMeters(parseFloat(height), heightUnit);

          updated[index].sqft = calculator.calculateSqft(widthInMeters, heightInMeters, add6Inch, qty);
        }
      }

      // Auto-calculate amount when rate or sqft changes
      if (['rate', 'sqft'].includes(field) || updated[index].addons.length > 0) {
        const { sqft, rate, addons } = updated[index];
        if (sqft && rate) {
          updated[index].amount = calculator.calculateProductAmount(sqft, rate, addons);
        }
      }

      return updated;
    });
  };

  const addProduct = () => {
    setProducts(prev => [...prev, { ...initialProductState }]);
  };

  const removeProduct = (index) => {
    setProducts(prev => prev.filter((_, i) => i !== index));
  };

  const openAddOnsModal = (index) => {
    setCurrentProductIndex(index);
    setShowAddOnsModal(true);
  };

  const handleAddOnsSave = (addons) => {
    if (currentProductIndex !== null) {
      handleProductChange(currentProductIndex, 'addons', addons);

      // Recalculate amount
      const product = products[currentProductIndex];
      if (product.sqft && product.rate) {
        const amount = calculator.calculateProductAmount(product.sqft, product.rate, addons);
        handleProductChange(currentProductIndex, 'amount', amount);
      }
    }
    setShowAddOnsModal(false);
    setCurrentProductIndex(null);
  };

  const handleSave = async () => {
    if (!customer.name || !customer.phone) {
      alert('Please fill in customer name and phone');
      return;
    }

    setIsSaving(true);
    try {
      const quotationData = {
        customer: { ...customer },
        items: products.map((product) => ({
          ...product,
          amount: parseFloat(product.amount || 0),
          sqft: parseFloat(product.sqft || 0),
          rate: parseFloat(product.rate || 0)
        })),
        totals,
        isConfirmed: quotationToEdit?.isConfirmed || false
      };

      let savedQuotation;
      if (quotationToEdit) {
        // Update existing quotation
        savedQuotation = await updateQuotation(quotationToEdit.id, quotationData);
      } else {
        // Create new quotation
        savedQuotation = await saveQuotation(quotationData);
      }

      console.log('Quotation saved successfully:', savedQuotation);

      // Reset form if it's a new quotation
      if (!quotationToEdit) {
        setCustomer(initialCustomerState);
        setProducts([{ ...initialProductState }]);
        setSelectedCustomerId('');
      }

      if (externalOnSave) {
        externalOnSave(savedQuotation);
      }

      alert('Quotation saved successfully!');
    } catch (error) {
      console.error('Error saving quotation:', error);
      alert('Error saving quotation: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPDF = async () => {
    if (!customer.name || !customer.phone) {
      alert('Please fill in customer details before exporting PDF');
      return;
    }

    setIsExporting(true);
    try {
      const quotationData = {
        customer,
        items: products,
        totals,
        isConfirmed: false,
        date: new Date().toISOString(),
        validity: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };

      const pdfDoc = await pdfGenerator.generateQuotationPDF(
        quotationData,
        companyInfo,
        "Quotation valid for 7 days\nInstallation extra\nTransport extra\nNo cancellation after confirmation\nWarranty as per product"
      );

      // Generate filename with quotation number if available
      const filename = quotationToEdit
        ? `Quotation-${quotationToEdit.quotationNo}.pdf`
        : `Quotation-${new Date().toISOString().split('T')[0]}.pdf`;

      pdfDoc.save(filename);

      alert('PDF exported successfully!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Error exporting PDF: ' + error.message);
    } finally {
      setIsExporting(false);
    }
  };

  const filteredCustomers = customers.filter(cust =>
    cust.name.toLowerCase().includes(customer.name.toLowerCase()) ||
    cust.phone.includes(customer.name)
  ).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">
          {quotationToEdit ? `Edit Quotation - ${quotationToEdit.quotationNo}` : 'Create Quotation'}
        </h2>
        <div className="flex space-x-3">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn-primary flex items-center space-x-2"
          >
            <Save size={20} />
            <span>{isSaving ? 'Saving...' : (quotationToEdit ? 'Update' : 'Save Quotation')}</span>
          </button>
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download size={20} />
            <span>{isExporting ? 'Exporting...' : 'Export PDF'}</span>
          </button>
        </div>
      </div>

      {/* Customer Details */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Customer Details</h3>

        {/* Customer Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Existing Customer
          </label>
          <div className="relative">
            <input
              type="text"
              value={customer.name}
              onChange={(e) => handleCustomerChange('name', e.target.value)}
              onFocus={() => setShowCustomerDropdown(true)}
              className="form-input pr-10"
              placeholder="Start typing customer name or select from dropdown"
            />
            <ChevronDown className="absolute right-3 top-2.5 text-gray-400" size={20} />

            {showCustomerDropdown && filteredCustomers.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {filteredCustomers.map((cust) => (
                  <button
                    key={cust.id}
                    onClick={() => handleSelectCustomer(cust)}
                    className="w-full text-left p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                  >
                    <div className="flex items-center space-x-3">
                      <User className="text-gray-400" size={16} />
                      <div>
                        <p className="font-medium text-gray-800">{cust.name}</p>
                        <p className="text-sm text-gray-600">{cust.phone}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              value={customer.name}
              onChange={(e) => handleCustomerChange('name', e.target.value)}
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
              value={customer.phone}
              onChange={(e) => handleCustomerChange('phone', e.target.value)}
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
              value={customer.address}
              onChange={(e) => handleCustomerChange('address', e.target.value)}
              className="form-input"
              rows={3}
              placeholder="Enter customer address"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              GSTIN
            </label>
            <input
              type="text"
              value={customer.gst}
              onChange={(e) => handleCustomerChange('gst', e.target.value)}
              className="form-input"
              placeholder="Enter GSTIN (optional)"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer Logo URL
            </label>
            <input
              type="url"
              value={customer.logo}
              onChange={(e) => handleCustomerChange('logo', e.target.value)}
              className="form-input"
              placeholder="https://example.com/logo.png"
            />
          </div>
        </div>
      </div>

      {/* Products Table */}
      <ProductTable
        products={products}
        onProductChange={handleProductChange}
        onAddProduct={addProduct}
        onRemoveProduct={removeProduct}
        onOpenAddOns={openAddOnsModal}
      />

      {/* Totals Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {/* GST Breakdown */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">GST Breakdown</h3>
            <div className="space-y-2">
              {totals.gstBreakdown.map((gst, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-gray-600">GST {gst.rate}</span>
                  <span className="font-semibold">₹{gst.gstAmount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Totals</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold">₹{totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Total GST:</span>
              <span className="font-semibold">₹{totals.totalGST.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Grand Total:</span>
              <span className="text-blue-600">₹{totals.grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* AddOns Modal */}
      {showAddOnsModal && (
        <AddOnsModal
          product={products[currentProductIndex]}
          onSave={handleAddOnsSave}
          onClose={() => setShowAddOnsModal(false)}
        />
      )}
    </div>
  );
}

export default QuotationForm;
