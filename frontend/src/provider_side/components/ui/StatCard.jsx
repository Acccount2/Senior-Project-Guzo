// Dashboard stat card. It shows an icon, a value, a title, and a trend badge
// whose color and arrow depend on the sign of the supplied trend value.

import React from 'react';

// Renders a single dashboard statistic with an icon and a trend indicator.
const StatCard = ({ title, value, icon: Icon, trend, color = 'neutral' }) => {
  // Background and text colors for the icon wrapper.
  const colorClasses = {
    primary: 'bg-primary-100 text-primary-600',
    info: 'bg-info-100 text-info-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
    danger: 'bg-danger-100 text-danger-600',
    neutral: 'bg-neutral-100 text-neutral-600'
  };

  // Pick the trend color and arrow based on whether the trend is positive.
  const trendColor = trend >= 0 ? 'text-primary-600' : 'text-danger-600';
  const trendIcon = trend >= 0 ? '↗' : '↘';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div className={`text-sm font-semibold ${trendColor}`}>
          {trendIcon} {Math.abs(trend)}%
        </div>
      </div>
      <div>
        <h3 className="text-2xl font-bold text-neutral-900 mb-1">{value}</h3>
        <p className="text-neutral-600 text-sm">{title}</p>
      </div>
    </div>
  );
};

export default StatCard;
