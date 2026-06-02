import React from 'react';

const HeatmapChart = ({ data }) => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getIntensity = (value) => {
    if (!value) return 'bg-gray-100';
    if (value > 80) return 'bg-red-600';
    if (value > 60) return 'bg-red-400';
    if (value > 40) return 'bg-orange-400';
    if (value > 20) return 'bg-yellow-400';
    return 'bg-green-400';
  };

  return (
    <div className="card overflow-x-auto">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Demand Heatmap</h3>
        <p className="text-sm text-gray-500">Demand intensity by hour and day</p>
      </div>
      <div className="min-w-[600px]">
        <div className="flex">
          <div className="w-16"></div>
          {hours.map((hour) => (
            <div key={hour} className="flex-1 text-center text-xs font-medium text-gray-500 py-2">
              {hour}:00
            </div>
          ))}
        </div>
        {days.map((day) => (
          <div key={day} className="flex items-center mb-1">
            <div className="w-16 text-sm font-medium text-gray-600">{day}</div>
            {hours.map((hour) => (
              <div
                key={`${day}-${hour}`}
                className={`flex-1 h-8 mx-0.5 rounded ${getIntensity(Math.random() * 100)} transition-all hover:opacity-80`}
                title={`${day} ${hour}:00 - ${Math.floor(Math.random() * 100)}% demand`}
              ></div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-center space-x-4 text-xs">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-400 rounded mr-1"></div>
          <span>Low</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-yellow-400 rounded mr-1"></div>
          <span>Medium</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-orange-400 rounded mr-1"></div>
          <span>High</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-red-600 rounded mr-1"></div>
          <span>Very High</span>
        </div>
      </div>
    </div>
  );
};

export default HeatmapChart;