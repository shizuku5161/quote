import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

const defaultAddons = [
  { name: 'Motor', price: 3000 },
  { name: 'Remote', price: 400 },
  { name: 'Used Condition', price: -500 },
  { name: 'Premium Fabric', price: 800 },
  { name: 'Installation', price: 1500 },
  { name: 'Transport', price: 800 }
];

function AddOnsModal({ product, onSave, onClose }) {
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [customAddon, setCustomAddon] = useState({ name: '', price: '' });

  useEffect(() => {
    if (product.addons) {
      setSelectedAddons([...product.addons]);
    }
  }, [product]);

  const toggleAddon = (addon) => {
    setSelectedAddons(prev => {
      const exists = prev.find(a => a.name === addon.name);
      if (exists) {
        return prev.filter(a => a.name !== addon.name);
      } else {
        return [...prev, addon];
      }
    });
  };

  const addCustomAddon = () => {
    if (customAddon.name && customAddon.price) {
      const newAddon = {
        name: customAddon.name,
        price: parseFloat(customAddon.price)
      };
      setSelectedAddons(prev => [...prev, newAddon]);
      setCustomAddon({ name: '', price: '' });
    }
  };

  const removeAddon = (addonName) => {
    setSelectedAddons(prev => prev.filter(a => a.name !== addonName));
  };

  const handleSave = () => {
    onSave(selectedAddons);
  };

  const totalAddonPrice = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            Add-ons for {product.particulars || 'Product'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {/* Default Add-ons */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-800 mb-3">
              Standard Add-ons
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {defaultAddons.map((addon) => {
                const isSelected = selectedAddons.find(a => a.name === addon.name);
                return (
                  <button
                    key={addon.name}
                    onClick={() => toggleAddon(addon)}
                    className={`p-3 border-2 rounded-lg text-left transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{addon.name}</span>
                      <span className={`font-semibold ${
                        addon.price >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {addon.price >= 0 ? '+' : ''}₹{addon.price}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Add-ons */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-800 mb-3">
              Custom Add-ons
            </h3>
            <div className="flex space-x-3 mb-3">
              <input
                type="text"
                value={customAddon.name}
                onChange={(e) => setCustomAddon(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Add-on name"
                className="form-input flex-1"
              />
              <input
                type="number"
                value={customAddon.price}
                onChange={(e) => setCustomAddon(prev => ({ ...prev, price: e.target.value }))}
                placeholder="Price"
                className="form-input w-32"
              />
              <button
                onClick={addCustomAddon}
                className="btn-primary whitespace-nowrap"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Selected Add-ons */}
          {selectedAddons.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-3">
                Selected Add-ons
              </h3>
              <div className="space-y-2">
                {selectedAddons.map((addon) => (
                  <div
                    key={addon.name}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div>
                      <span className="font-medium">{addon.name}</span>
                      <span className={`ml-2 font-semibold ${
                        addon.price >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {addon.price >= 0 ? '+' : ''}₹{addon.price}
                      </span>
                    </div>
                    <button
                      onClick={() => removeAddon(addon.name)}
                      className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
          <div>
            <span className="text-gray-600">Total Add-ons:</span>
            <span className={`ml-2 text-lg font-semibold ${
              totalAddonPrice >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {totalAddonPrice >= 0 ? '+' : ''}₹{totalAddonPrice}
            </span>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="btn-primary"
            >
              Save Add-ons
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddOnsModal;
