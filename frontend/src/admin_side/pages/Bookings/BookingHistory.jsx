import React, { useEffect, useMemo, useState } from 'react';
import api from '../../../shared/api/api.js';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/ui/vendor/paymentUi/ui/card.jsx';
import { Separator } from '../../../shared/ui/vendor/paymentUi/ui/separator.jsx';
import { Badge } from '../../../shared/ui/vendor/paymentUi/ui/badge.jsx';
import { Calendar, User, DollarSign, Hash, CheckCircle, Clock, Users, Filter, RefreshCw, X } from 'lucide-react';

const statusColor = (s) => {
  const v = (s || '').toLowerCase();
  if (v === 'paid') return 'text-success-600';
  if (v === 'refunded') return 'text-danger-600';
  if (v === 'pending' || v === 'refund_requested' || v === 'processing') return 'text-yellow-600';
  return 'text-neutral-600';
};

const parseLocalDate = (str) => {
  const [y, m, d] = (str || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 0, 0, 0, 0);
};

const BookingRow = ({ b, onDecide }) => {
  const dep = b?.departure;
  const pkg = dep?.package;
  const tour = pkg?.tour;
  return (
    <Card className="shadow-sm border border-neutral-100">
      <CardContent className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="space-y-1 border-r pr-4">
            <p className="font-semibold text-neutral-800 flex items-center"><User size={14} className="mr-2" />{b.name || '-'}</p>
            <p className="text-neutral-500 truncate">{b.email || '-'}</p>
            <p className="text-neutral-500">{b.phone || '-'}</p>
          </div>
          <div className="space-y-2 border-r px-4">
            <div className="flex items-center gap-2 text-neutral-600">
              <Users size={14} />
              <span>{b.travelers} Traveler{b.travelers > 1 ? 's' : ''}</span>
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
          <div className="space-y-2 pl-4">
            <div className="flex items-center gap-2">
              <CheckCircle size={14} className={b.status === 'paid' ? 'text-success-500' : b.status === 'refunded' ? 'text-danger-500' : 'text-yellow-500'} />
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
          <div className="mt-4 pt-4 border-t text-xs text-neutral-600 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>Destination: {tour?.destination?.name || '-'}</div>
            <div>Tour: {tour?.title || '-'}</div>
            <div>Package: {pkg?.name || '-'}</div>
          </div>
        )}
        {b.status === 'refund_requested' && (
          <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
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
      </CardContent>
    </Card>
  );
};

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [dateField, setDateField] = useState('createdAt');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings');
      if (data?.success) setBookings(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Approve or reject a pending refund request and refresh the queue on success.
  const handleDecision = async (booking, action) => {
    const verb = action === 'approve' ? 'approve' : 'reject';
    if (!window.confirm(`Are you sure you want to ${verb} the refund for this booking?`)) return;
    try {
      const { data } = await api.patch(`/bookings/${booking._id}/refund`, { action });
      if (data?.success) {
        window.alert(action === 'approve' ? 'Refund approved.' : 'Refund rejected.');
        load();
      } else {
        window.alert(data?.message || 'Failed to update refund');
      }
    } catch (error) {
      window.alert(error?.response?.data?.message || 'Failed to update refund');
    }
  };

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

  const reset = () => {
    setStatus('all');
    setDateField('createdAt');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="max-w-screen-2xl mx-auto p-6 bg-neutral-50 min-h-screen">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-semibold text-neutral-900">Booking History</h2>
          <Badge variant="secondary">All time</Badge>
        </div>
        <div className="flex items-end gap-3">
          <div>
            <label className="block text-xs text-neutral-600 mb-1">Status</label>
            <select value={status} onChange={(e)=>setStatus(e.target.value)} className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="all">All</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="refund_requested">Refund Requested</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-neutral-600 mb-1">Date Field</label>
            <select value={dateField} onChange={(e)=>setDateField(e.target.value)} className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="createdAt">Booking date</option>
              <option value="paidAt">Payment date</option>
              <option value="departure">Departure date</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-neutral-600 mb-1">From</label>
            <input type="date" value={dateFrom} onChange={(e)=>setDateFrom(e.target.value)} className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <div>
            <label className="block text-xs text-neutral-600 mb-1">To</label>
            <input type="date" value={dateTo} onChange={(e)=>setDateTo(e.target.value)} className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <button onClick={reset} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm border border-neutral-200 hover:bg-neutral-50"><RefreshCw className="w-4 h-4" />Clear</button>
        </div>
      </div>

      <Card className="mb-4 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="p-3 rounded-lg bg-white border">
              <div className="text-xs text-neutral-500">Total</div>
              <div className="text-xl font-semibold">{filtered.length}</div>
            </div>
            <div className="p-3 rounded-lg bg-white border">
              <div className="text-xs text-neutral-500">Paid</div>
              <div className="text-xl font-semibold">{filtered.filter(b=> (b.status||'').toLowerCase()==='paid').length}</div>
            </div>
            <div className="p-3 rounded-lg bg-white border">
              <div className="text-xs text-neutral-500">Pending</div>
              <div className="text-xl font-semibold">{filtered.filter(b=> (b.status||'').toLowerCase()==='pending').length}</div>
            </div>
            <div className="p-3 rounded-lg bg-white border">
              <div className="text-xs text-neutral-500">Refund Requested</div>
              <div className="text-xl font-semibold">{filtered.filter(b=> (b.status||'').toLowerCase()==='refund_requested').length}</div>
            </div>
            <div className="p-3 rounded-lg bg-white border">
              <div className="text-xs text-neutral-500">Refunded</div>
              <div className="text-xl font-semibold">{filtered.filter(b=> (b.status||'').toLowerCase()==='refunded').length}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="py-20 text-center text-neutral-500">Loading...</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <BookingRow key={b._id} b={b} onDecide={handleDecision} />
          ))}
          {filtered.length === 0 && (
            <Card className="shadow-sm">
              <CardContent className="py-16 text-center text-neutral-600 text-sm">No bookings found</CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingHistory;
