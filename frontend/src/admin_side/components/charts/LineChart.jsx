// LineChart renders a revenue and bookings trend line with optional area, average and brush controls.

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, Legend, Brush, ReferenceLine } from 'recharts';
import { primary, info, neutral } from '../../../shared/theme/colors.js';

// Renders the trend chart and shows an empty state when there is no data.
const CustomLineChart = ({
  data,
  xKey,
  yKey,
  color = primary[500],
  height = 300,
  period = 'month',
  showArea = false,
  showAvg = false,
  showBrush = false,
  showLegend = false,
  strokeWidth = 3,
  numberFormat,
  secondary = { key: 'bookings', color: info[500], dashed: true },
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-neutral-50 rounded-lg">
        <p className="text-neutral-500">No data available</p>
      </div>
    );
  }

  const defaultNumberFormat = (value) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
    return `$${value}`;
  };
  const formatYAxis = numberFormat || defaultNumberFormat;

  // Renders the tooltip shown when hovering a point.
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-neutral-200 rounded-lg shadow-md">
          <p className="font-semibold text-neutral-900">
            {(() => {
              // Formats the tooltip title based on the selected period.
              if (!label) return '';
              if (period === 'day') return label;
              if (period === 'week') return `Week ${String(label).split('-')[1]}`;
              if (period === 'month') return String(label).slice(0, 7);
              return label;
            })()}
          </p>
          <p className="text-primary-600">
            Revenue: <span className="font-bold">${payload[0].value.toLocaleString()}</span>
          </p>
          {payload[1] && (
            <p className="text-info-600">
              Bookings: <span className="font-bold">{payload[1].value}</span>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Computes the average of the primary value so it can be drawn as a reference line.
  const avg = showAvg
    ? (data.reduce((sum, d) => sum + (Number(d[yKey]) || 0), 0) / Math.max(data.length, 1))
    : null;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 24, left: 10, bottom: 5 }}>
        {showArea && (
          <defs>
            <linearGradient id="lineColorGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0.04} />
            </linearGradient>
          </defs>
        )}
        <CartesianGrid strokeDasharray="3 3" stroke={neutral[100]} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => {
            // Shortens the axis label based on the selected period.
            if (period === 'day') return value.slice(5);
            if (period === 'week') return `Week ${value.split('-')[1]}`;
            if (period === 'month') return value.slice(0, 7);
            return value;
          }}
        />
        <YAxis tick={{ fontSize: 12 }} tickFormatter={formatYAxis} width={60} />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: neutral[200] }} />
        {showLegend && <Legend />}
        <Line
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={strokeWidth}
          dot={{ fill: color, strokeWidth: 2, r: 3 }}
          activeDot={{ r: 6, fill: color }}
        />
        {showArea && (
          <Area
            type="monotone"
            dataKey={yKey}
            stroke="none"
            fill="url(#lineColorGradient)"
            isAnimationActive={false}
          />
        )}
        {secondary && data[0]?.[secondary.key] && (
          <Line
            type="monotone"
            dataKey={secondary.key}
            stroke={secondary.color || info[500]}
            strokeWidth={2}
            strokeDasharray={secondary.dashed ? '5 5' : undefined}
            dot={{ fill: secondary.color || info[500], strokeWidth: 2, r: 2 }}
          />
        )}
        {showAvg && (
          <ReferenceLine y={avg} stroke={neutral[400]} strokeDasharray="3 3" label={{ value: 'Avg', position: 'right', fill: neutral[500], fontSize: 12 }} />
        )}
        {showBrush && (
          <Brush dataKey={xKey} height={20} stroke={primary[500]} travellerWidth={8} />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
};

export default CustomLineChart;
