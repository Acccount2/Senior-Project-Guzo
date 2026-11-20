// Pie chart wrapper around recharts. It maps booking statuses to colors, shows a
// custom tooltip with counts and percentages, and renders a custom legend. A
// placeholder is shown when there is no data.

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { primary, info, warning, danger, violet, cyan } from '../../../shared/theme/colors.js';

// Draws the provider pie chart and paints each slice based on its status name.
const CustomPieChart = ({ data, height = 300, showLegend = true }) => {
  // Render a placeholder when the dataset is empty.
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-neutral-50 rounded-lg">
        <p className="text-neutral-500">No data available</p>
      </div>
    );
  }

  const DEFAULT_COLOR = cyan[500];

  // Maps backend status keys and their synonyms to theme colors.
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

  // Cleans a raw status label and resolves known synonyms to a canonical key.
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

  // Picks a slice color and falls back to the default color when unknown.
  const colorFor = (name) => {
    const key = normalizeStatus(name);
    return statusColors[key] || DEFAULT_COLOR;
  };

  // Tooltip shown on hover with the slice name, count, and share of the total.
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

  // Legend that lists every slice with its color dot and label.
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
