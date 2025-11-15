import React from 'react';
import { FileText, CheckCircle, AlertTriangle, Package } from 'lucide-react';

function StatsCards({ stats }) {
  const cards = [
    {
      title: "Today's Quotes",
      value: stats.todayQuotes,
      icon: FileText,
      color: 'blue'
    },
    {
      title: "Confirmed Quotes",
      value: stats.confirmedQuotes,
      icon: CheckCircle,
      color: 'green'
    },
    {
      title: "Total Quotes",
      value: stats.totalQuotes,
      icon: FileText,
      color: 'purple'
    },
    {
      title: "Low Stock Items",
      value: stats.lowStockItems,
      icon: AlertTriangle,
      color: 'yellow'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-50 text-blue-600 border-blue-200',
      green: 'bg-green-50 text-green-600 border-green-200',
      purple: 'bg-purple-50 text-purple-600 border-purple-200',
      yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className={`card border-2 ${getColorClasses(card.color)}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-75">{card.title}</p>
                <p className="text-2xl font-bold mt-1">{card.value}</p>
              </div>
              <div className={`p-3 rounded-full ${getColorClasses(card.color)}`}>
                <Icon size={24} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default StatsCards;
