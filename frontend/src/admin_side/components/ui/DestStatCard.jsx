// StatCard renders a small destination statistic with an icon, a label and a loadable value.

import React from 'react';

// Renders the destination stat row and shows dots while the value is loading.
const StatCard = ({ icon, label, value, loading }) => (
  <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 flex items-center space-x-4">
    <div className="text-neutral-400">{icon}</div>
    <div>
      <p className="text-neutral-500 text-sm">{label}</p>
      <p className="text-neutral-900 font-bold text-lg">{loading ? '...' : value}</p>
    </div>
  </div>
);

export default StatCard;
