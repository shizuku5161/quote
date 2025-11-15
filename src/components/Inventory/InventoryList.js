import React, { useState } from 'react';
import { Plus, Search, AlertTriangle, Package, TrendingUp, History } from 'lucide-react';
import { useDatabase } from '../../contexts/DatabaseContext';
import StockInModal from './StockInModal';

function InventoryList() {
  const { inventory, saveInventoryItem } = useDatabase();
  const [searchTerm, setSearchTerm] = useState('');
  const [showStockInModal, setShowStockInModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const filteredInventory = inventory.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockItems = filteredInventory.filter(item => item.totalQty <= 10);

  const handleStockIn = (item) => {
    setSelectedItem(item);
    setShowStockInModal(true);
  };

  const handleStockInSubmit = async (stockData) => {
    try {
      const updatedItem = {
        ...selectedItem,
        totalQty: (selectedItem.totalQty || 0) + parseFloat(stockData.quantity),
        lastPurchaseRate: parseFloat(stockData.rate),
        avgRate: calculateAverageRate(selectedItem, stockData),
        history: [
          ...(selectedItem.history || []),
          {
            type: 'in',
            qty: parseFloat(stockData.quantity),
            rate: parseFloat(stockData.rate),
            supplier: stockData.supplier,
            date: new Date().toISOString(),
            note: stockData.notes
          }
        ]
      };

      await saveInventoryItem(updatedItem);
      setShowStockInModal(false);
      setSelectedItem(null);
    } catch (error) {
      console.error('Error updating inventory:', error);
      alert('Error updating inventory');
    }
  };

  const calculateAverageRate = (item, stockData) => {
    const oldTotalValue = (item.avgRate || 0) * (item.totalQty || 0);
    const newValue = parseFloat(stockData.quantity) * parseFloat(stockData.rate);
    const newTotalQty = (item.totalQty || 0) + parseFloat(stockData.quantity);
    return (oldTotalValue + newValue) / newTotalQty;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Inventory Management</h2>
          <p className="text-gray-600">Manage your stock and track inventory levels</p>
        </div>
        <button
          onClick={() => setShowStockInModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Stock</span>
        </button>
      </div>

      {/* Search and Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search inventory items..."
              className="form-input pl-10"
            />
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="text-orange-600" size={24} />
            <div>
              <p className="text-orange-800 font-semibold">
                {lowStockItems.length} Low Stock Items
              </p>
              <p className="text-orange-600 text-sm">Needs attention</p>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full table-rounded">
            <thead>
              <tr>
                <th className="text-left">Item Name</th>
                <th className="text-left">Stock</th>
                <th className="text-left">Unit</th>
                <th className="text-left">Avg. Rate</th>
                <th className="text-left">Last Rate</th>
                <th className="text-left">Status</th>
                <th className="text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.map((item) => (
                <tr key={item.id} className="fade-in">
                  <td className="font-medium text-gray-800">{item.name}</td>
                  <td>
                    <span className={`font-semibold ${
                      item.totalQty <= 10 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {item.totalQty}
                    </span>
                  </td>
                  <td className="text-gray-600">{item.unit || 'pcs'}</td>
                  <td className="text-gray-600">₹{item.avgRate?.toFixed(2) || '0.00'}</td>
                  <td className="text-gray-600">₹{item.lastPurchaseRate?.toFixed(2) || '0.00'}</td>
                  <td>
                    {item.totalQty <= 10 ? (
                      <span className="status-badge bg-red-100 text-red-800">
                        Low Stock
                      </span>
                    ) : (
                      <span className="status-badge bg-green-100 text-green-800">
                        In Stock
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleStockIn(item)}
                        className="flex items-center space-x-1 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition-colors"
                      >
                        <TrendingUp size={14} />
                        <span>Stock In</span>
                      </button>
                      <button className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 transition-colors">
                        <History size={14} />
                        <span>History</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredInventory.length === 0 && (
            <div className="text-center py-12">
              <Package size={48} className="mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500 text-lg">No inventory items found</p>
              <p className="text-gray-400">
                {searchTerm ? 'Try changing your search terms' : 'Start by adding stock to your inventory'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Stock In Modal */}
      {showStockInModal && (
        <StockInModal
          item={selectedItem}
          onSubmit={handleStockInSubmit}
          onClose={() => {
            setShowStockInModal(false);
            setSelectedItem(null);
          }}
        />
      )}
    </div>
  );
}

export default InventoryList;
