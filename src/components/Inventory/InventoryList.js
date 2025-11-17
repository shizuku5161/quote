import React, { useState } from 'react';
import { Plus, Search, AlertTriangle, Package, TrendingUp, History, Upload, Download, Trash2 } from 'lucide-react';
import { useDatabase } from '../../contexts/DatabaseContext';
import Papa from 'papaparse';
import StockInModal from './StockInModal';

function InventoryList() {
  const { inventory, saveInventoryItem, deleteInventoryItem, importInventory } = useDatabase();
  const [searchTerm, setSearchTerm] = useState('');
  const [showStockInModal, setShowStockInModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isImporting, setIsImporting] = useState(false);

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

  const handleDeleteItem = async (itemId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      try {
        await deleteInventoryItem(itemId);
      } catch (error) {
        alert('Error deleting item: ' + error.message);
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
          const inventoryData = results.data.map(row => ({
            name: row.name || row.Name || '',
            unit: row.unit || row.Unit || 'pcs',
            totalQty: parseFloat(row.totalQty || row.qty || row.Qty || 0),
            avgRate: parseFloat(row.avgRate || row.rate || row.Rate || 0),
            lastPurchaseRate: parseFloat(row.lastPurchaseRate || row.lastRate || 0),
            description: row.description || row.Description || '',
            supplier: row.supplier || row.Supplier || ''
          })).filter(c => c.name && c.totalQty > 0);

          if (inventoryData.length === 0) {
            alert('No valid inventory data found in CSV');
            setIsImporting(false);
            return;
          }

          await importInventory(inventoryData);
          alert(`Successfully imported ${inventoryData.length} inventory items`);
          event.target.value = '';
        } catch (error) {
          alert('Error importing inventory: ' + error.message);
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
    const csv = Papa.unparse(inventory.map(item => ({
      name: item.name,
      unit: item.unit || 'pcs',
      totalQty: item.totalQty || 0,
      avgRate: item.avgRate?.toFixed(2) || '0.00',
      lastPurchaseRate: item.lastPurchaseRate?.toFixed(2) || '0.00',
      description: item.description || '',
      supplier: item.supplier || ''
    })));

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Inventory Management</h2>
          <p className="text-gray-600">Manage your stock and track inventory levels</p>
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
            disabled={inventory.length === 0}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download size={20} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setShowStockInModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Add Stock</span>
          </button>
        </div>
      </div>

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
                {lowStockItems.length} Low Stock
              </p>
              <p className="text-orange-600 text-sm">Needs attention</p>
            </div>
          </div>
        </div>
      </div>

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
                      <button
                        onClick={(e) => handleDeleteItem(item.id, e)}
                        className="flex items-center space-x-1 px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200 transition-colors"
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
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
                {searchTerm ? 'Try changing your search terms' : 'Start by adding stock to your inventory or import from CSV'}
              </p>
            </div>
          )}
        </div>
      </div>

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
