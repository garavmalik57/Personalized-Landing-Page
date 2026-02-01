import React from 'react';
import { Smartphone } from 'lucide-react';

const LoadingSpinner = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Smartphone className="w-6 h-6 text-blue-600" />
        </div>
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">Loading Mobile Phones</h3>
        <p className="text-gray-600">AI is analyzing thousands of phones for you...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;