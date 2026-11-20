// PieChart renders a status distribution donut that maps each status to a theme color.

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { primary, info, warning, danger, violet, cyan } from '../../../shared/theme/colors.js';

// Renders the donut chart and shows an empty state when there is no data.
const CustomPieChart = ({ data, height = 300, showLegend = true }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-neutral-50 rounded-lg">
        <p className="text-neutral-500">No data available</p>
      </div>
    );
  }

  const DEFAULT_COLOR = cyan[500];

  // Maps each booking status to a theme color, matching the backend status keys.
  const statusColors = {
    completed: primary[500],
    paid: primary[500],
    confirmed: info[500],
    processing: info[500],
    pending: warning[500],
    cancelled: danger[500],
    failed: danger[500],
    refunded: violet[500],
    refund_requested: violet[500],
  };

  // Cleans a raw status label and maps common synonyms to a known status key.
  const normalizeStatus = (name) => {
    const raw = String(name || '').toLowerCase().trim();
    const base = raw
      .replace(/[-\s]+/g, '_')
      .replace(/[^a-z0-9_]/g, '');
    const synonyms = {
      success: 'paid',
      succeeded: 'paid',
      complete: 'completed',
      processing_payment: 'processing',
      in_progress: 'processing',
      canceled: 'cancelled',
      refundrequest: 'refund_requested',
      refundrequestedd: 'refund_requested',
    };
    return synonyms[base] || base;
  };

  // Returns the color for a status name, falling back to the default color.
  const colorFor = (name) => {
    const key = normalizeStatus(name);
    return statusColors[key] || DEFAULT_COLOR;
  };

  // Renders the tooltip shown when hovering a slice.
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-neutral-200 rounded-lg shadow-md">
          <p className="font-semibold text-neutral-900">{payload[0].name}</p>
          <p className="text-neutral-600">
            Count: <span className="font-bold">{payload[0].value}</span>
          </p>
          <p className="text-neutral-600">
            Percentage: <span className="font-bold">
              {((payload[0].value / data.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1)}%
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  // Renders the legend entries shown below the chart.
  const CustomLegend = ({ payload }) => (
    <div className="flex flex-wrap justify-center gap-4 mt-4">
      {payload.map((entry, index) => (
        <div key={`legend-${index}`} className="flex items-center">
          <div
            className="w-3 h-3 rounded-full mr-2"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-sm text-neutral-600">{entry.value}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="80%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={colorFor(entry.name)}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      {showLegend && (
        <CustomLegend payload={data.map((entry) => ({
          value: entry.name,
          color: colorFor(entry.name),
          type: 'square'
        }))} />
      )}
    </div>
  );
};

export default CustomPieChart;
