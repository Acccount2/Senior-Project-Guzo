// Table building blocks for the provider side. It exports the table shell plus
// header, body, row, cell, action cell, empty state, loading state, and a
// pagination control.

import React from 'react';

// Outer table wrapper that adds the rounded frame and horizontal scrolling.
export const Table = ({ children, className = '' }) => {
  return (
    <div className="overflow-hidden bg-white border border-neutral-200 rounded-lg shadow">
      <div className="overflow-x-auto">
        <table className={`min-w-full table-fixed divide-y divide-neutral-200 ${className}`}>
          {children}
        </table>
      </div>
    </div>
  );
};

// Header section of the table.
export const TableHeader = ({ children, className = '' }) => {
  return (
    <thead className={`bg-neutral-50 ${className}`}>
      {children}
    </thead>
  );
};

// Body section of the table.
export const TableBody = ({ children, className = '' }) => {
  return (
    <tbody className={`bg-white divide-y divide-neutral-200 ${className}`}>
      {children}
    </tbody>
  );
};

// Table row that becomes clickable when an onClick handler is passed.
export const TableRow = ({ children, className = '', onClick, ...props }) => {
  return (
    <tr
      className={`hover:bg-neutral-50 transition-colors duration-200 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </tr>
  );
};

// Table cell that renders a header cell or a body cell with alignment options.
export const TableCell = ({
  children,
  isHeader = false,
  className = '',
  align = 'left',
  width,
  ...props
}) => {
  const CellTag = isHeader ? 'th' : 'td';
  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  const baseClasses = isHeader
    ? 'px-6 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-normal break-words'
    : 'px-6 py-4 text-sm text-neutral-900 whitespace-normal break-words';

  return (
    <CellTag
      className={`${baseClasses} ${alignClass[align]} ${className}`}
      style={{ width }}
      {...props}
    >
      {children}
    </CellTag>
  );
};

// Right aligned cell used for row action buttons.
export const TableActionCell = ({ children, className = '' }) => {
  return (
    <td className={`px-6 py-4 text-sm font-medium text-right ${className}`}>
      <div className="flex items-center justify-end space-x-2">
        {children}
      </div>
    </td>
  );
};

// Full width row shown when there are no records to display.
export const TableEmpty = ({ message = 'No data available', icon, className = '' }) => {
  return (
    <tr>
      <td colSpan="100%" className={`px-6 py-12 text-center ${className}`}>
        <div className="flex flex-col items-center justify-center space-y-3">
          {icon && <div className="text-neutral-400">{icon}</div>}
          <p className="text-sm text-neutral-500">{message}</p>
        </div>
      </td>
    </tr>
  );
};

// Skeleton rows shown while data is loading.
export const TableLoading = ({ rows = 5, columns = 4 }) => {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow key={rowIndex}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <TableCell key={colIndex}>
              <div className="animate-pulse">
                <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
              </div>
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
};

// Pagination control with a page size selector and page buttons.
export const TablePagination = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  itemsPerPageOptions = [10, 25, 50, 100],
}) => {
  // Compute the first and last record numbers currently visible.
  const startItem =
    totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem =
    totalItems === 0 ? 0 : Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="bg-white px-6 py-3 border-t border-neutral-200 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-neutral-700">Show</span>
          <select
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(parseInt(e.target.value))}
            className="border border-neutral-300 rounded px-2 py-1 text-sm focus:ring-primary-500 focus:border-primary-500"
          >
            {itemsPerPageOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <span className="text-sm text-neutral-700">entries</span>
        </div>

        <div className="text-sm text-neutral-700">
          Showing {startItem} to {endItem} of {totalItems} results
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1 text-sm border border-neutral-300 rounded hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        <div className="flex items-center space-x-1">
          {Array.from({ length: Math.min(totalPages, 5) }).map((_, index) => {
            let pageNumber;
            if (totalPages <= 5) {
              pageNumber = index + 1;
            } else if (currentPage <= 3) {
              pageNumber = index + 1;
            } else if (currentPage >= totalPages - 2) {
              pageNumber = totalPages - 4 + index;
            } else {
              pageNumber = currentPage - 2 + index;
            }

            return (
              <button
                key={pageNumber}
                onClick={() => onPageChange(pageNumber)}
                className={`px-3 py-1 text-sm border rounded ${
                  currentPage === pageNumber
                    ? "bg-primary-500 text-white border-primary-500"
                    : "border-neutral-300 hover:bg-neutral-50"
                }`}
              >
                {pageNumber}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1 text-sm border border-neutral-300 rounded hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
};
