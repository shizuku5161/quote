import React, { useState } from 'react';
import { Edit, Eye, Download, Search, Filter, CheckCircle } from 'lucide-react';
import { useDatabase } from '../../contexts/DatabaseContext';
import { formatDate, formatCurrency, getQuotationStatus } from '../../utils/helpers';
import QuotationPreview from './QuotationPreview';
import QuotationForm from './QuotationForm';

function QuotationHistory() {
  const { quotations, confirmQuotation, saveQuotation } = useDatabase();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [viewMode, setViewMode] = useState(null); // 'view', 'edit', or 'form'

  const filteredQuotations = quotations.filter(quote => {
    // Search filter
    const matchesSearch =
      quote.quotationNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.customer?.phone?.includes(searchTerm);

    // Status filter
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'confirmed' && quote.isConfirmed) ||
      (filterStatus === 'pending' && !quote.isConfirmed);

    return matchesSearch && matchesStatus;
  });

  const handleEdit = (quotation) => {
    setSelectedQuotation(quotation);
    setViewMode('form');
  };

  const handleView = (quotation) => {
    setSelectedQuotation(quotation);
    setViewMode('view');
  };

  const handleClosePreview = () => {
    setSelectedQuotation(null);
    setViewMode(null);
  };

  const handleSaveQuotation = async (updatedQuotation) => {
    try {
      await saveQuotation(updatedQuotation);
      handleClosePreview();
      alert('Quotation updated successfully!');
    } catch (error) {
      console.error('Error updating quotation:', error);
      alert('Error updating quotation: ' + error.message);
    }
  };

  const handleConfirmQuotation = async (quotationId) => {
    try {
      await confirmQuotation(quotationId);
      alert('Quotation confirmed successfully!');
    } catch (error) {
      console.error('Error confirming quotation:', error);
      alert('Error confirming quotation: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Quotation History</h2>
          <p className="text-gray-600">View and manage all your quotations</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by quotation no, customer name or phone..."
                className="form-input pl-10 w-full"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter size={16} className="text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="form-select"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Quotations Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full table-rounded">
            <thead>
              <tr>
                <th className="text-left p-3">Quotation No</th>
                <th className="text-left p-3">Customer</th>
                <th className="text-left p-3">Date</th>
                <th className="text-left p-3">Amount</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuotations.map((quotation) => {
                const status = getQuotationStatus(quotation);

                return (
                  <tr key={quotation.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-3 font-medium text-gray-800">
                      {quotation.quotationNo}
                    </td>
                    <td className="p-3">
                      <div>
                        <p className="font-medium text-gray-800">{quotation.customer?.name}</p>
                        <p className="text-sm text-gray-600">{quotation.customer?.phone}</p>
                      </div>
                    </td>
                    <td className="p-3 text-gray-600">
                      {formatDate(quotation.date)}
                    </td>
                    <td className="p-3 font-semibold text-gray-800">
                      {formatCurrency(quotation.totals?.grandTotal || 0)}
                    </td>
                    <td className="p-3">
                      <span className={status.class}>{status.text}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleView(quotation)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleEdit(quotation)}
                          className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        {!quotation.isConfirmed && (
                          <button
                            onClick={() => handleConfirmQuotation(quotation.id)}
                            className="flex items-center space-x-1 px-2 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                          >
                            <CheckCircle size={14} />
                            <span>Confirm</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredQuotations.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <div className="max-w-xs mx-auto">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📋</span>
                </div>
                <p className="text-lg font-medium mb-2">
                  {quotations.length === 0 ? 'No quotations yet' : 'No quotations found'}
                </p>
                <p className="text-sm">
                  {quotations.length === 0
                    ? 'Create your first quotation to get started'
                    : 'Try changing your search or filter criteria'
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quotation Preview/Edit Modal */}
      {selectedQuotation && viewMode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800">
                  {viewMode === 'form' ? 'Edit Quotation' : 'View Quotation'} - {selectedQuotation.quotationNo}
                </h2>
                <button
                  onClick={handleClosePreview}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <span className="text-2xl">×</span>
                </button>
              </div>
            </div>

            <div className="max-h-[calc(90vh-120px)] overflow-y-auto">
              {viewMode === 'form' ? (
                <QuotationForm
                  quotationToEdit={selectedQuotation}
                  onSave={handleSaveQuotation}
                />
              ) : (
                <QuotationPreview
                  quotation={selectedQuotation}
                  onClose={handleClosePreview}
                  mode={viewMode}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuotationHistory;
