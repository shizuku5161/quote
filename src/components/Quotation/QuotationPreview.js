import React from 'react';
import { Download, Printer, Eye, FileText, Calendar, User, Save } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, formatDate } from '../../utils/helpers';

function QuotationPreview({ quotation, onClose, mode = 'view', onSave }) {
  const { companyInfo, settings } = useApp();

  if (!quotation) return null;

  const handleExport = async () => {
    try {
      // PDF export logic would go here
      alert('PDF export functionality would be implemented here');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Error exporting PDF: ' + error.message);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    if (onSave) {
      onSave(quotation);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 print:border-0 print:shadow-none">
      {/* Header */}
      <div className="flex justify-between items-start mb-8 print:mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{companyInfo.name}</h1>
          <p className="text-gray-600">{companyInfo.address}</p>
          <p className="text-gray-600">Phone: {companyInfo.phone}</p>
          <p className="text-gray-600">Email: {companyInfo.email}</p>
        </div>

        <div className="text-right">
          <h2 className="text-3xl font-bold text-blue-600 mb-2">QUOTATION</h2>
          <p className="text-gray-700 font-semibold">No: {quotation.quotationNo}</p>
          <p className="text-gray-600">Date: {formatDate(quotation.date)}</p>
          <p className="text-gray-600">Valid Until: {formatDate(quotation.validity)}</p>
        </div>
      </div>

      {/* Customer Details */}
      <div className="mb-8 print:mb-6">
        <div className="flex items-center space-x-2 mb-3">
          <User size={18} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-800">Customer Details</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
          <div>
            <p className="font-semibold text-gray-800">{quotation.customer?.name}</p>
            <p className="text-gray-600">Phone: {quotation.customer?.phone}</p>
          </div>
          <div>
            {quotation.customer?.address && (
              <p className="text-gray-600">Address: {quotation.customer.address}</p>
            )}
            {quotation.customer?.gst && (
              <p className="text-gray-600">GSTIN: {quotation.customer.gst}</p>
            )}
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="mb-8 print:mb-6">
        <table className="w-full table-rounded print:border print:border-gray-300">
          <thead>
            <tr className="bg-gray-50 print:bg-gray-100">
              <th className="text-left p-3 font-semibold text-gray-700">S.No</th>
              <th className="text-left p-3 font-semibold text-gray-700">Particulars</th>
              <th className="text-left p-3 font-semibold text-gray-700">Width</th>
              <th className="text-left p-3 font-semibold text-gray-700">Height</th>
              <th className="text-left p-3 font-semibold text-gray-700">Qty</th>
              <th className="text-left p-3 font-semibold text-gray-700">Sq.Ft</th>
              <th className="text-left p-3 font-semibold text-gray-700">Rate</th>
              <th className="text-left p-3 font-semibold text-gray-700">Amount</th>
            </tr>
          </thead>
          <tbody>
            {quotation.items?.map((item, index) => (
              <tr key={index} className="border-t border-gray-100">
                <td className="p-3">{index + 1}</td>
                <td className="p-3">
                  <div>
                    <p className="font-medium">{item.particulars}</p>
                    {item.addons && item.addons.length > 0 && (
                      <div className="text-sm text-gray-600 mt-1">
                        {item.addons.map((addon, i) => (
                          <p key={i} className="italic">
                            + {addon.name}: {formatCurrency(addon.price)}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </td>
                <td className="p-3">
                  {item.width} {item.widthUnit || 'm'}
                </td>
                <td className="p-3">
                  {item.height} {item.heightUnit || 'm'}
                </td>
                <td className="p-3">{item.qty}</td>
                <td className="p-3">{item.sqft?.toFixed(2) || '-'}</td>
                <td className="p-3">{item.rate ? formatCurrency(item.rate) : '-'}</td>
                <td className="p-3 font-semibold">
                  {item.amount ? formatCurrency(item.amount) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-end mb-8 print:mb-6">
        <div className="w-64 space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-semibold">
              {formatCurrency(quotation.totals?.subtotal || 0)}
            </span>
          </div>

          {quotation.totals?.gstBreakdown?.map((gst, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span className="text-gray-600">GST {gst.rate}:</span>
              <span>{formatCurrency(gst.gstAmount)}</span>
            </div>
          ))}

          <div className="flex justify-between border-t pt-2">
            <span className="text-lg font-bold text-gray-800">Grand Total:</span>
            <span className="text-lg font-bold text-blue-600">
              {formatCurrency(quotation.totals?.grandTotal || 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="border-t pt-6 print:pt-4">
        <h4 className="font-semibold text-gray-800 mb-2">Terms & Conditions:</h4>
        <div className="text-sm text-gray-600 space-y-1">
          {settings.termsConditions?.split('\n').map((line, index) => (
            <p key={index}>• {line}</p>
          ))}
        </div>
      </div>

      {/* Action Buttons - Hidden in print */}
      <div className="flex justify-end space-x-3 mt-6 print:hidden no-print">
        {mode === 'edit' && (
          <button
            onClick={handleSave}
            className="btn-primary flex items-center space-x-2"
          >
            <Save size={16} />
            <span>Save Changes</span>
          </button>
        )}
        <button
          onClick={handleExport}
          className="btn-primary flex items-center space-x-2"
        >
          <Download size={16} />
          <span>Export PDF</span>
        </button>
        <button
          onClick={handlePrint}
          className="btn-secondary flex items-center space-x-2"
        >
          <Printer size={16} />
          <span>Print</span>
        </button>
        {onClose && (
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}

export default QuotationPreview;
