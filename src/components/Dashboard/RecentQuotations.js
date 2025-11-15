import React, { useState } from 'react';
import { FileText, Eye, Edit, CheckCircle, Clock } from 'lucide-react';
import { formatDate, formatCurrency, getQuotationStatus } from '../../utils/helpers';

function RecentQuotations({ quotations }) {
  const [filter, setFilter] = useState('all'); // all, pending, confirmed

  const filteredQuotations = quotations.filter(quote => {
    if (filter === 'all') return true;
    if (filter === 'pending') return !quote.isConfirmed;
    if (filter === 'confirmed') return quote.isConfirmed;
    return true;
  }).slice(0, 10);

  const getStatusIcon = (quotation) => {
    if (quotation.isConfirmed) {
      return <CheckCircle size={16} className="text-green-600" />;
    }
    return <Clock size={16} className="text-yellow-600" />;
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Recent Quotations</h3>

        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              filter === 'all'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              filter === 'pending'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('confirmed')}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              filter === 'confirmed'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Confirmed
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {filteredQuotations.map((quotation) => {
          const status = getQuotationStatus(quotation);

          return (
            <div
              key={quotation.id}
              className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                  <FileText size={16} />
                </div>
                <div>
                  <p className="font-medium text-gray-800">
                    {quotation.quotationNo}
                  </p>
                  <p className="text-sm text-gray-600">
                    {quotation.customer?.name} • {formatDate(quotation.date)}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="font-semibold text-gray-800">
                    {formatCurrency(quotation.totals?.grandTotal || 0)}
                  </p>
                  <div className="flex items-center space-x-1 mt-1">
                    {getStatusIcon(quotation)}
                    <span className={`text-xs ${status.class.replace('status-badge', '')}`}>
                      {status.text}
                    </span>
                  </div>
                </div>

                <div className="flex space-x-1">
                  <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                    <Eye size={16} />
                  </button>
                  <button className="p-1 text-gray-400 hover:text-green-600 transition-colors">
                    <Edit size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredQuotations.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <FileText size={48} className="mx-auto mb-3 opacity-50" />
          <p>No quotations found</p>
          <p className="text-sm">Create your first quotation to get started</p>
        </div>
      )}
    </div>
  );
}

export default RecentQuotations;
