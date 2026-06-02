import React, { useState } from 'react';
import { formatCurrency, formatPercentage } from '../../utils/formatters';
import { ChevronUpIcon, ChevronDownIcon, CheckIcon } from '@heroicons/react/24/solid';

const ScenarioCompare = ({ scenarios, onSelectScenario }) => {
  const [selectedId, setSelectedId] = useState(null);
  const [sortBy, setSortBy] = useState('revenue');
  const [sortOrder, setSortOrder] = useState('desc');

  if (!scenarios || scenarios.length === 0) {
    return (
      <div className="card">
        <div className="text-center text-gray-500 py-8">
          No scenarios to compare. Run a simulation first.
        </div>
      </div>
    );
  }

  const getSortedScenarios = () => {
    const sorted = [...scenarios];
    sorted.sort((a, b) => {
      let aVal, bVal;
      switch (sortBy) {
        case 'price':
          aVal = a.price;
          bVal = b.price;
          break;
        case 'revenue':
          aVal = a.revenue;
          bVal = b.revenue;
          break;
        case 'demand':
          aVal = a.demand;
          bVal = b.demand;
          break;
        case 'change':
          aVal = a.revenue_change_pct;
          bVal = b.revenue_change_pct;
          break;
        default:
          aVal = a.revenue;
          bVal = b.revenue;
      }
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
    });
    return sorted;
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return null;
    return sortOrder === 'desc' ? 
      <ChevronDownIcon className="w-4 h-4 inline ml-1" /> : 
      <ChevronUpIcon className="w-4 h-4 inline ml-1" />;
  };

  const handleSelectScenario = (scenario, index) => {
    setSelectedId(index);
    if (onSelectScenario) {
      onSelectScenario(scenario);
    }
  };

  const getChangeColor = (change) => {
    if (change > 5) return 'text-green-600';
    if (change > 0) return 'text-green-500';
    if (change < -5) return 'text-red-600';
    if (change < 0) return 'text-red-500';
    return 'text-gray-500';
  };

  const sortedScenarios = getSortedScenarios();

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Scenario Comparison</h3>
        <div className="text-xs text-gray-500">{scenarios.length} scenarios</div>
      </div>
      
      {/* Table Header */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-3 text-sm font-semibold text-gray-600">Scenario</th>
              <th 
                className="text-right py-3 px-3 text-sm font-semibold text-gray-600 cursor-pointer hover:text-gray-800"
                onClick={() => handleSort('price')}
              >
                Price <SortIcon field="price" />
              </th>
              <th 
                className="text-right py-3 px-3 text-sm font-semibold text-gray-600 cursor-pointer hover:text-gray-800"
                onClick={() => handleSort('demand')}
              >
                Demand <SortIcon field="demand" />
              </th>
              <th 
                className="text-right py-3 px-3 text-sm font-semibold text-gray-600 cursor-pointer hover:text-gray-800"
                onClick={() => handleSort('revenue')}
              >
                Revenue <SortIcon field="revenue" />
              </th>
              <th 
                className="text-right py-3 px-3 text-sm font-semibold text-gray-600 cursor-pointer hover:text-gray-800"
                onClick={() => handleSort('change')}
              >
                Change <SortIcon field="change" />
              </th>
              <th className="text-center py-3 px-3 text-sm font-semibold text-gray-600">Select</th>
             </tr>
          </thead>
          <tbody>
            {sortedScenarios.map((scenario, idx) => (
              <tr 
                key={idx} 
                className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                  selectedId === idx ? 'bg-primary-50' : ''
                }`}
              >
                <td className="py-3 px-3">
                  <div className="font-medium text-gray-800">{scenario.scenario_name}</div>
                  {scenario.recommendation && (
                    <div className="text-xs text-gray-500">{scenario.recommendation}</div>
                  )}
                </td>
                <td className="py-3 px-3 text-right font-medium">
                  {formatCurrency(scenario.price)}
                </td>
                <td className="py-3 px-3 text-right">
                  {Math.round(scenario.demand).toLocaleString()}
                </td>
                <td className="py-3 px-3 text-right font-semibold">
                  {formatCurrency(scenario.revenue)}
                </td>
                <td className={`py-3 px-3 text-right font-semibold ${getChangeColor(scenario.revenue_change_pct)}`}>
                  {scenario.revenue_change_pct > 0 ? '+' : ''}{scenario.revenue_change_pct?.toFixed(1)}%
                </td>
                <td className="py-3 px-3 text-center">
                  <button
                    onClick={() => handleSelectScenario(scenario, idx)}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                      selectedId === idx
                        ? 'bg-primary-600 text-white'
                        : 'border-2 border-gray-300 hover:border-primary-400'
                    }`}
                  >
                    {selectedId === idx && <CheckIcon className="w-4 h-4" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Best Scenario Highlight */}
      {sortedScenarios.length > 0 && (
        <div className="mt-4 p-3 bg-green-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-green-800">🏆 Best Scenario</div>
              <div className="text-xs text-green-700">
                {sortedScenarios[0].scenario_name} - {formatPercentage(sortedScenarios[0].revenue_change_pct)} revenue increase
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-green-800">
                {formatCurrency(sortedScenarios[0].revenue)}
              </div>
              <div className="text-xs text-green-700">
                vs {formatCurrency(sortedScenarios[sortedScenarios.length - 1]?.revenue)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScenarioCompare;