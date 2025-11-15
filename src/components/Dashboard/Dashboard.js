import React from 'react';
import { useDatabase } from '../../contexts/DatabaseContext';
import StatsCards from './StatsCards';
import RecentQuotations from './RecentQuotations';

function Dashboard() {
  const { quotations, inventory } = useDatabase();

  const today = new Date().toDateString();
  const todaysQuotes = quotations.filter(
    quote => new Date(quote.date).toDateString() === today
  );

  const confirmedQuotes = quotations.filter(quote => quote.isConfirmed);
  const lowStockItems = inventory.filter(item => item.totalQty <= 10);

  const stats = {
    todayQuotes: todaysQuotes.length,
    confirmedQuotes: confirmedQuotes.length,
    totalQuotes: quotations.length,
    lowStockItems: lowStockItems.length
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Quotations */}
        <div className="xl:col-span-2">
          <RecentQuotations quotations={quotations.slice(0, 10)} />
        </div>

        {/* Low Stock Warnings */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Low Stock Alerts
          </h3>
          {lowStockItems.length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              All items are sufficiently stocked
            </p>
          ) : (
            <div className="space-y-3">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-sm text-gray-600">
                      Remaining: {item.totalQty} {item.unit}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                    Low Stock
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
