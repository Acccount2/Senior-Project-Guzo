import React from 'react';

const StatCard = ({ icon, label, value, loading }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center space-x-4">
    <div className="text-gray-400">{icon}</div>
    <div>
      <p className="text-gray-500 text-sm">{label}</p>
      <p className="text-gray-900 font-bold text-lg">{loading ? '...' : value}</p>
    </div>
  </div>
);

export default StatCard;
