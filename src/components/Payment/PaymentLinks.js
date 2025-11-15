import React, { useState } from 'react';
import { QrCode, Copy, Share2, Download } from 'lucide-react';
import { calculator } from '../../utils/calculations';

function PaymentLinks() {
  const [paymentData, setPaymentData] = useState({
    upiId: '',
    amount: '',
    note: 'Payment for Decor Drapes Instyle'
  });
  const [generatedLink, setGeneratedLink] = useState('');
  const [copied, setCopied] = useState(false);

  const generatePaymentLink = () => {
    if (!paymentData.upiId || !paymentData.amount) {
      alert('Please enter UPI ID and amount');
      return;
    }

    const link = calculator.generateUPILink(paymentData.upiId, paymentData.amount, paymentData.note);
    setGeneratedLink(link);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = generatedLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const sharePayment = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Payment Request',
          text: `Please pay ₹${paymentData.amount} via UPI`,
          url: generatedLink,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      copyToClipboard();
      alert('Payment link copied to clipboard. You can share it manually.');
    }
  };

  const generateQRCode = () => {
    // In a real app, you would generate a QR code here
    // For now, we'll use a placeholder
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(generatedLink)}`;
    return qrCodeUrl;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Payment Links</h2>
          <p className="text-gray-600">Create UPI payment links and QR codes</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Create Payment Link
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                UPI ID *
              </label>
              <input
                type="text"
                value={paymentData.upiId}
                onChange={(e) => setPaymentData(prev => ({ ...prev, upiId: e.target.value }))}
                className="form-input"
                placeholder="yourname@upi"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                value={paymentData.amount}
                onChange={(e) => setPaymentData(prev => ({ ...prev, amount: e.target.value }))}
                className="form-input"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Note
              </label>
              <textarea
                value={paymentData.note}
                onChange={(e) => setPaymentData(prev => ({ ...prev, note: e.target.value }))}
                className="form-input"
                rows={3}
                placeholder="Enter payment description..."
              />
            </div>

            <button
              onClick={generatePaymentLink}
              className="w-full btn-primary"
            >
              Generate Payment Link
            </button>
          </div>
        </div>

        {/* Generated Link & QR Code */}
        {generatedLink && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Payment Ready
            </h3>

            <div className="space-y-4">
              {/* QR Code */}
              <div className="text-center">
                <div className="bg-white p-4 rounded-lg border border-gray-200 inline-block">
                  <img
                    src={generateQRCode()}
                    alt="QR Code"
                    className="w-48 h-48 mx-auto"
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2">Scan to pay</p>
              </div>

              {/* Payment Link */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Link
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={generatedLink}
                    readOnly
                    className="form-input flex-1 bg-gray-50"
                  />
                  <button
                    onClick={copyToClipboard}
                    className="btn-secondary flex items-center space-x-2 whitespace-nowrap"
                  >
                    <Copy size={16} />
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button
                  onClick={sharePayment}
                  className="flex-1 btn-primary flex items-center justify-center space-x-2"
                >
                  <Share2 size={16} />
                  <span>Share</span>
                </button>
                <button className="flex-1 btn-secondary flex items-center justify-center space-x-2">
                  <Download size={16} />
                  <span>Save QR</span>
                </button>
              </div>

              {/* Payment Details */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">Payment Details</h4>
                <div className="space-y-1 text-sm text-blue-700">
                  <p><strong>UPI ID:</strong> {paymentData.upiId}</p>
                  <p><strong>Amount:</strong> ₹{parseFloat(paymentData.amount).toFixed(2)}</p>
                  <p><strong>Note:</strong> {paymentData.note}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Instructions */}
      {!generatedLink && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            How to Use Payment Links
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                1
              </div>
              <p>Enter your UPI ID and amount</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                2
              </div>
              <p>Generate payment link and QR code</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                3
              </div>
              <p>Share with customers for easy payments</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PaymentLinks;
