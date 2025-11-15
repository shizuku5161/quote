import React from 'react';
import { Plus, Trash2, Package } from 'lucide-react';

function ProductTable({
  products,
  onProductChange,
  onAddProduct,
  onRemoveProduct,
  onOpenAddOns
}) {
  const units = ['sqft', 'meter', 'cm', 'inches', 'pcs', 'custom'];
  const dimensionUnits = ['mm', 'cm', 'm', 'inch', 'ft'];

  const handleInputChange = (index, field, value) => {
    onProductChange(index, field, value);
  };

  const calculateAmount = (product) => {
    if (product.sqft && product.rate) {
      const baseAmount = product.sqft * parseFloat(product.rate);
      const addonTotal = product.addons?.reduce((sum, addon) => sum + parseFloat(addon.price), 0) || 0;
      return baseAmount + addonTotal;
    }
    return 0;
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Product Details</h3>
        <button
          onClick={onAddProduct}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Product</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-rounded">
          <thead>
            <tr>
              <th className="text-left">S.No</th>
              <th className="text-left">Particulars</th>
              <th className="text-left">Width</th>
              <th className="text-left">Height</th>
              <th className="text-left">Qty</th>
              <th className="text-left">Add 6"</th>
              <th className="text-left">Unit</th>
              <th className="text-left">Sq.Ft</th>
              <th className="text-left">Rate</th>
              <th className="text-left">Amount</th>
              <th className="text-left">Add-ons</th>
              <th className="text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={index} className="fade-in">
                <td className="text-center p-2">{index + 1}</td>

                <td className="p-2">
                  <input
                    type="text"
                    value={product.particulars}
                    onChange={(e) => handleInputChange(index, 'particulars', e.target.value)}
                    className="form-input text-sm w-full"
                    placeholder="Product name"
                  />
                </td>

                <td className="p-2">
                  <div className="flex space-x-1">
                    <input
                      type="number"
                      step="0.01"
                      value={product.width}
                      onChange={(e) => handleInputChange(index, 'width', e.target.value)}
                      className="form-input text-sm w-16"
                      placeholder="0.00"
                    />
                    <select
                      value={product.widthUnit}
                      onChange={(e) => handleInputChange(index, 'widthUnit', e.target.value)}
                      className="form-select text-sm w-16"
                    >
                      {dimensionUnits.map(unit => (
                        <option key={unit} value={unit}>{unit}</option>
                      ))}
                    </select>
                  </div>
                </td>

                <td className="p-2">
                  <div className="flex space-x-1">
                    <input
                      type="number"
                      step="0.01"
                      value={product.height}
                      onChange={(e) => handleInputChange(index, 'height', e.target.value)}
                      className="form-input text-sm w-16"
                      placeholder="0.00"
                    />
                    <select
                      value={product.heightUnit}
                      onChange={(e) => handleInputChange(index, 'heightUnit', e.target.value)}
                      className="form-select text-sm w-16"
                    >
                      {dimensionUnits.map(unit => (
                        <option key={unit} value={unit}>{unit}</option>
                      ))}
                    </select>
                  </div>
                </td>

                <td className="p-2">
                  <input
                    type="number"
                    value={product.qty}
                    onChange={(e) => handleInputChange(index, 'qty', parseInt(e.target.value) || 1)}
                    className="form-input text-sm w-16"
                    min="1"
                  />
                </td>

                <td className="text-center p-2">
                  <input
                    type="checkbox"
                    checked={product.add6Inch}
                    onChange={(e) => handleInputChange(index, 'add6Inch', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                </td>

                <td className="p-2">
                  <select
                    value={product.unit}
                    onChange={(e) => handleInputChange(index, 'unit', e.target.value)}
                    className="form-select text-sm w-20"
                  >
                    {units.map(unit => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </td>

                <td className="p-2">
                  <input
                    type="number"
                    step="0.01"
                    value={product.sqft || ''}
                    readOnly
                    className="form-input text-sm w-20 bg-gray-50"
                    placeholder="Auto"
                  />
                </td>

                <td className="p-2">
                  <input
                    type="number"
                    step="0.01"
                    value={product.rate}
                    onChange={(e) => handleInputChange(index, 'rate', e.target.value)}
                    className="form-input text-sm w-24"
                    placeholder="0.00"
                  />
                </td>

                <td className="p-2">
                  <input
                    type="number"
                    step="0.01"
                    value={calculateAmount(product).toFixed(2)}
                    readOnly
                    className="form-input text-sm w-24 bg-gray-50 font-semibold"
                  />
                </td>

                <td className="p-2">
                  <button
                    onClick={() => onOpenAddOns(index)}
                    className={`flex items-center space-x-1 px-2 py-1 rounded text-sm ${
                      product.addons?.length > 0
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-gray-100 text-gray-700 border border-gray-300'
                    }`}
                  >
                    <Package size={14} />
                    <span>({product.addons?.length || 0})</span>
                  </button>
                </td>

                <td className="p-2">
                  {products.length > 1 && (
                    <button
                      onClick={() => onRemoveProduct(index)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {products.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Package size={48} className="mx-auto mb-2 opacity-50" />
            <p>No products added yet. Click "Add Product" to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductTable;
