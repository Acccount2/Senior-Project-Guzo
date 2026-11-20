// Dropdown date range picker. It offers quick preset ranges and lets the user
// set a custom start and end date, then reports the range through onChange.

import React, { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

// Renders the date range dropdown that reports the selected range.
const DateRangePicker = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Quick ranges offered at the top of the dropdown.
  const presetRanges = [
    { label: 'Today', days: 0 },
    { label: 'Last 7 days', days: 7 },
    { label: 'Last 30 days', days: 30 },
    { label: 'Last 90 days', days: 90 },
    { label: 'This year', days: new Date().getDate() + (new Date().getMonth() * 30) }
  ];

  // Builds a range that ends today and starts the given number of days back.
  const handlePresetSelect = (days) => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    onChange({ startDate, endDate });
    setIsOpen(false);
  };

  // Formats a date for display in the trigger button.
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 border border-neutral-300 rounded-lg hover:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
      >
        <Calendar className="h-4 w-4 text-neutral-500" />
        <span className="text-sm text-neutral-700">
          {formatDate(value.startDate)} - {formatDate(value.endDate)}
        </span>
        <ChevronDown className="h-4 w-4 text-neutral-500" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-neutral-200 rounded-lg shadow-lg z-10">
          <div className="p-2">
            <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2 px-2">
              Preset Ranges
            </h4>
            {presetRanges.map((preset) => (
              <button
                key={preset.label}
                onClick={() => handlePresetSelect(preset.days)}
                className="w-full text-left px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 rounded-md transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="border-t border-neutral-200 p-2">
            <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2 px-2">
              Custom Range
            </h4>
            <div className="space-y-2">
              <div>
                <label className="block text-xs text-neutral-600 mb-1">From</label>
                <input
                  type="date"
                  value={value.startDate.toISOString().split('T')[0]}
                  onChange={(e) => onChange({ ...value, startDate: new Date(e.target.value) })}
                  className="w-full px-2 py-1 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">To</label>
                <input
                  type="date"
                  value={value.endDate.toISOString().split('T')[0]}
                  onChange={(e) => onChange({ ...value, endDate: new Date(e.target.value) })}
                  className="w-full px-2 py-1 text-sm border border-neutral-300 rounded-md"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
