// BarChart renders a simple user growth bar chart and shows an empty state when there is no data.

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { violet, neutral } from '../../../shared/theme/colors.js';

// Renders the bar chart and formats the axis labels from the selected period.
const CustomBarChart = ({ data, xKey, yKey, color = violet[500], height = 300, period }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-neutral-50 rounded-lg">
        <p className="text-neutral-500">No data available</p>
      </div>
    );
  }

  // Renders the tooltip shown when hovering a bar.
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-neutral-200 rounded-lg shadow-md">
          <p className="font-semibold text-neutral-900">{label}</p>
          <p className="text-purple-600">
            Users: <span className="font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={neutral[100]} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => {
            // Shortens the axis label based on the selected period.
            if (period === 'day') return value.slice(5);
            if (period === 'week') return `Week ${value.split('-')[1]}`;
            if (period === 'month') return value.slice(5);
            return value;
          }}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey={yKey}
          fill={color}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default CustomBarChart;
