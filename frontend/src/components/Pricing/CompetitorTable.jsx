import React from 'react';
import { formatCurrency } from '../../utils/formatters';

const CompetitorTable = ({ data }) => {
  const competitors = data?.competitor_details || [
    { competitor: 'Amazon', price: 89.99, difference_percent: -5.5 },
    { competitor: 'Walmart', price: 94.99, difference_percent: 0.5 },
    { competitor: 'BestBuy', price: 99.99, difference_percent: 5.8 },
    { competitor: 'Target', price: 92.99, difference_percent: -1.5 },
  ];

  return (
    <div className="card">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Competitor Price Analysis</h3>
        <p className="text-sm text-gray-500">Real-time market pricing data</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Competitor</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Price</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Difference</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Position</th>
            </tr>
          </thead>
          <tbody>
            {competitors.map((comp, index) => (
              <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4 text-sm text-gray-800">{comp.competitor}</td>
                <td className="py-3 px-4 text-sm font-medium text-gray-800">{formatCurrency(comp.price)}</td>
                <td className="py-3 px-4">
                  <span className={`text-sm font-medium ${comp.difference_percent > 0 ? 'text-success' : 'text-error'}`}>
                    {comp.difference_percent > 0 ? '+' : ''}{comp.difference_percent?.toFixed(1)}%
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`badge-${comp.difference_percent > 5 ? 'warning' : comp.difference_percent < -5 ? 'success' : 'info'}`}>
                    {comp.difference_percent > 5 ? 'Premium' : comp.difference_percent < -5 ? 'Discount' : 'Competitive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data?.competitors_analyzed && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Competitors Analyzed</span>
            <span className="font-semibold text-gray-800">{data.competitors_analyzed}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompetitorTable;