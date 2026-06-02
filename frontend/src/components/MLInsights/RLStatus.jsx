import React from 'react';
import { CpuChipIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const RLStatus = ({ rlRecommendation, isTraining }) => {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">RL Agent Status</h3>
        <CpuChipIcon className="w-5 h-5 text-gray-400" />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Agent Status</span>
          <span className={`badge-${isTraining ? 'warning' : 'success'}`}>
            {isTraining ? 'Training...' : 'Active'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Exploration Rate</span>
          <span className="font-mono text-sm">
            {((rlRecommendation?.exploration_rate || 0.1) * 100).toFixed(1)}%
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Confidence Score</span>
          <div className="flex items-center space-x-2">
            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary-600 rounded-full"
                style={{ width: `${((rlRecommendation?.confidence_score || 0.5) * 100)}%` }}
              />
            </div>
            <span className="text-sm">{((rlRecommendation?.confidence_score || 0.5) * 100).toFixed(0)}%</span>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Last Action</span>
            <span className="font-medium">{rlRecommendation?.action || 'No action taken'}</span>
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-2">
            <ChartBarIcon className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-800">Learning Progress</span>
          </div>
          <div className="w-full h-2 bg-purple-200 rounded-full overflow-hidden">
            <div className="h-full bg-purple-600 rounded-full" style={{ width: '65%' }} />
          </div>
          <div className="text-xs text-purple-700 mt-1">65% convergence achieved</div>
        </div>
      </div>
    </div>
  );
};

export default RLStatus;