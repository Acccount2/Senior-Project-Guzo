// Bookings page for the provider. It shows booking history with status and date
// filters and a second tab that lists booked packages with performance numbers.

import React, { useEffect, useMemo, useState } from 'react';
import { providerSideApi } from '../../../shared/api/api.js';
import toast from 'react-hot-toast';
import { Calendar, User, DollarSign, Hash, CheckCircle, Clock, Users, RefreshCw, X } from 'lucide-react';

// Map a booking status to the color used for its text.
const statusColor = (s) => {
  const v = (s || '').toLowerCase();
  if (v === 'paid') return 'text-success-600';
  if (v === 'refunded') return 'text-danger-600';
  if (v === 'pending' || v === 'refund_requested') return 'text-yellow-600';
  return 'text-neutral-600';
};

// Map a booking status to the color used for its status dot.
const statusDot = (s) => {
  const v = (s || '').toLowerCase();
  if (v === 'paid') return 'text-success-500';
  if (v === 'refunded') return 'text-danger-500';
  return 'text-yellow-500';
};

// Parse a date string into a local date at midnight, or null when invalid.
const parseLocalDate = (str) => {
  const [y, m, d] = (str || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 0, 0, 0, 0);
};

// Single booking card that shows traveler, trip, and payment details.
const BookingRow = ({ b, onDecide }) => {
  const dep = b?.departure;
  const pkg = dep?.package;
  const tour = pkg?.tour;
  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="space-y-1 md:border-r md:pr-4 border-neutral-100">
          <p className="font-semibold text-neutral-800 flex items-center"><User size={14} className="mr-2" />{b.name || '-'}</p>
          <p className="text-neutral-500 truncate">{b.email || '-'}</p>
          <p className="text-neutral-500">{b.phone || '-'}</p>
        </div>
        <div className="space-y-2 md:border-r md:px-4 border-neutral-100">
          <div className="flex items-center gap-2 text-neutral-600">
            <Users size={14} />
            <span>{b.travelers} Traveler{b.travelers > 1 ? 's' : ''} · {b.ticketType || '-'}</span>
          </div>
          <div className="flex items-center gap-2 text-neutral-600">
            <Calendar size={14} />
            <span>Travel Date: {dep?.date ? new Date(dep.date).toLocaleDateString() : 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2 text-neutral-600">
            <Clock size={14} />
            <span>Booked: {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : 'N/A'}</span>
          </div>
        </div>
        <div className="space-y-2 md:pl-4">
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className={statusDot(b.status)} />
            <span className={`font-medium capitalize ${statusColor(b.status)}`}>{String(b.status || '').replace(/_/g, ' ')}</span>
          </div>
          <div className="flex items-center gap-2 text-neutral-600">
            <DollarSign size={14} />
            <span>Total: {Number(b.totalAmount || 0).toLocaleString()} ETB</span>
          </div>
          <div className="flex items-center gap-2 text-neutral-500">
            <Hash size={14} />
            <span className="truncate" title={b.tx_ref}>Ref: {b.tx_ref}</span>
          </div>
        </div>
      </div>
      {pkg && (
        <div className="mt-4 pt-4 border-t border-neutral-100 text-xs text-neutral-600 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div>Destination: {tour?.destination?.name || '-'}</div>
          <div>Tour: {tour?.title || '-'}</div>
          <div>Package: {pkg?.name || '-'}</div>
        </div>
      )}
      {b.status === 'refund_requested' && (
        <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-wrap gap-2">
          <button
            onClick={() => onDecide(b, 'approve')}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-success-600 text-white hover:bg-success-700"
          >
            <CheckCircle size={16} /> Approve refund
          </button>
          <button
            onClick={() => onDecide(b, 'reject')}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border border-danger-300 text-danger-600 hover:bg-danger-50"
          >
            <X size={16} /> Reject refund
          </button>
        </div>
      )}
    </div>
  );
};

// Card that summarizes a package and its booking performance.
const BookedPackageRow = ({ p }) => (
  <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4">
    <div className="flex items-center justify-between mb-3">
      <h4 className="font-semibold text-neutral-800">{p.name || 'Unnamed package'}</h4>
      <span className="text-sm text-neutral-500">{Number(p.price || 0).toLocaleString()} ETB</span>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
      <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
        <div className="text-xs text-neutral-500">Total Bookings</div>
        <div className="text-lg font-semibold text-neutral-800">{p.totalBookings || 0}</div>
      </div>
      <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
        <div className="text-xs text-neutral-500">Paid Bookings</div>
        <div className="text-lg font-semibold text-success-600">{p.paidBookings || 0}</div>
      </div>
      <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
        <div className="text-xs text-neutral-500">Travelers</div>
        <div className="text-lg font-semibold text-neutral-800">{p.totalTravelers || 0}</div>
      </div>
      <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
        <div className="text-xs text-neutral-500">Revenue</div>
        <div className="text-lg font-semibold text-neutral-800">{Number(p.totalRevenue || 0).toLocaleString()} ETB</div>
      </div>
    </div>
    {p.lastBookingAt && (
      <p className="mt-3 text-xs text-neutral-500">Last booking: {new Date(p.lastBookingAt).toLocaleDateString()}</p>
    )}
  </div>
);

// Bookings page that switches between history and booked packages tabs.
const BookingManagement = () => {
  const [activeTab, setActiveTab] = useState('history');
  const [bookings, setBookings] = useState([]);
  const [bookedPackages, setBookedPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [dateField, setDateField] = useState('createdAt');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Load bookings and booked packages.
  const load = async () => {
    setLoading(true);
    try {
      const [bookingsRes, packagesRes] = await Promise.all([
        providerSideApi.bookings.getAll(),
        providerSideApi.bookings.getBookedPackages()
      ]);
      if (bookingsRes?.success) setBookings(bookingsRes.data || []);
      if (packagesRes?.success) setBookedPackages(packagesRes.data || []);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  // Load the page data once when the page mounts.
  useEffect(() => {
    load();
  }, []);

  // Approve or reject a pending refund request and refresh the list on success.
  const handleDecision = async (booking, action) => {
    const verb = action === 'approve' ? 'approve' : 'reject';
    if (!window.confirm(`Are you sure you want to ${verb} the refund for this booking?`)) return;
    try {
      await providerSideApi.bookings.decideRefund(booking._id, action);
      window.alert(action === 'approve' ? 'Refund approved.' : 'Refund rejected.');
      load();
    } catch (error) {
      window.alert(error?.response?.data?.message || 'Failed to update refund');
    }
  };

  // Check whether a date falls inside the selected from and to range.
  const inRange = (d) => {
    if (!d) return false;
    const date = d instanceof Date ? d : new Date(d);
    if (dateFrom) {
      const from = parseLocalDate(dateFrom);
      if (from && date < from) return false;
    }
    if (dateTo) {
      const to = parseLocalDate(dateTo);
      if (to) {
        to.setHours(23, 59, 59, 999);
        if (date > to) return false;
      }
    }
    return true;
  };

  // Apply the status and date filters to the booking list.
  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const s = (b.status || '').toLowerCase();
      const okS = status === 'all' || s === status;
      let target = null;
      if (dateField === 'createdAt') target = b.createdAt ? new Date(b.createdAt) : null;
      else if (dateField === 'paidAt') target = b.paidAt ? new Date(b.paidAt) : null;
      else if (dateField === 'departure') target = b?.departure?.date ? new Date(b.departure.date) : null;
      const okD = (!dateFrom && !dateTo) || (target && inRange(target));
      return okS && okD;
    });
  }, [bookings, status, dateField, dateFrom, dateTo]);

  // Reset every filter back to its default value.
  const reset = () => {
    setStatus('all');
    setDateField('createdAt');
    setDateFrom('');
    setDateTo('');
  };

  const tabs = [
    { key: 'history', name: 'Booking History' },
    { key: 'packages', name: 'Booked Packages' }
  ];

  return (
    <div className="p-6 bg-neutral-50 min-h-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-neutral-900">Bookings</h1>
        <p className="text-neutral-600 mt-1">Track bookings and performance for your packages.</p>
      </div>

      <div className="border-b border-neutral-200 mb-6">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.key
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {loading ? (
        <div className="py-20 text-center text-neutral-500">Loading...</div>
      ) : activeTab === 'history' ? (
        <>
          <div className="mb-6 flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs text-neutral-600 mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
                <option value="refund_requested">Refund Requested</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-neutral-600 mb-1">Date Field</label>
              <select value={dateField} onChange={(e) => setDateField(e.target.value)} className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="createdAt">Booking date</option>
                <option value="paidAt">Payment date</option>
                <option value="departure">Departure date</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-neutral-600 mb-1">From</label>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-xs text-neutral-600 mb-1">To</label>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <button onClick={reset} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm border border-neutral-200 hover:bg-neutral-50">
              <RefreshCw className="w-4 h-4" />Clear
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 mb-4 p-4">
            <h3 className="text-base font-semibold text-neutral-800 mb-3">Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
                <div className="text-xs text-neutral-500">Total</div>
                <div className="text-xl font-semibold">{filtered.length}</div>
              </div>
              <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
                <div className="text-xs text-neutral-500">Paid</div>
                <div className="text-xl font-semibold">{filtered.filter((b) => (b.status || '').toLowerCase() === 'paid').length}</div>
              </div>
              <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
                <div className="text-xs text-neutral-500">Pending</div>
                <div className="text-xl font-semibold">{filtered.filter((b) => (b.status || '').toLowerCase() === 'pending').length}</div>
              </div>
              <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
                <div className="text-xs text-neutral-500">Refund Requested</div>
                <div className="text-xl font-semibold">{filtered.filter((b) => (b.status || '').toLowerCase() === 'refund_requested').length}</div>
              </div>
              <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
                <div className="text-xs text-neutral-500">Refunded</div>
                <div className="text-xl font-semibold">{filtered.filter((b) => (b.status || '').toLowerCase() === 'refunded').length}</div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filtered.map((b) => (
              <BookingRow key={b._id} b={b} onDecide={handleDecision} />
            ))}
            {filtered.length === 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 py-16 text-center text-neutral-600 text-sm">No bookings found</div>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          {bookedPackages.map((p) => (
            <BookedPackageRow key={p._id} p={p} />
          ))}
          {bookedPackages.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 py-16 text-center text-neutral-600 text-sm">No booked packages yet</div>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingManagement;
