import React, { useEffect, useState } from "react";
import { bookingsApi } from "../../../shared/api/api";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/vendor/paymentUi/ui/card.jsx";
import { Separator } from "../../../shared/ui/vendor/paymentUi/ui/separator.jsx";
import { Badge } from "../../../shared/ui/vendor/paymentUi/ui/badge.jsx";
import { Calendar, Users, Tag, MapPin, Receipt, RefreshCw, Filter, X } from "lucide-react";

export const BookingSummary = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateField, setDateField] = useState('departure'); // 'departure' | 'paidAt' | 'createdAt'
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await bookingsApi.getMine();
        if (res.success) {
          setBookings(res.data || []);
        } else {
          setBookings([]);
          console.error(res.message);
        }
      } catch (e) {
        console.error("Failed to fetch bookings", e);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const res = await bookingsApi.getMine();
      if (res.success) {
        setBookings(res.data || []);
      } else {
        setBookings([]);
        console.error(res.message);
      }
    } catch (e) {
      console.error("Failed to fetch bookings", e);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const canRefund = (b) => {
    if (b.status !== 'paid' || !b.paidAt) return false;
    const paidAt = new Date(b.paidAt).getTime();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    return Date.now() - paidAt <= threeDaysMs;
  };

  const handleDownloadReceipt = async (b) => {
    // Prefer the same formatting as PaymentStatus: client-generated PDF from receipt view
    if (b?.tx_ref && b.status === 'paid') {
      const baseUrl = import.meta.env.VITE_PUBLIC_BASE_URL || window.location.origin;
      const url = `${baseUrl}/payment-status?tx_ref=${encodeURIComponent(b.tx_ref)}&view=pdf`;
      window.open(url, '_blank');
      return;
    }

    // Fallback to server-generated PDF
    try {
      const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';
      const res = await fetch(`${base}/bookings/${b._id}/receipt`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` }
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        try {
          const err = await res.json();
          alert(err?.message || 'Failed to fetch receipt');
        } catch {
          alert('Failed to fetch receipt');
        }
        return;
      }

      if (contentType.includes('application/pdf')) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const cd = res.headers.get('content-disposition') || '';
        const match = cd.match(/filename="?([^";]+)"?/i);
        const filename = match ? match[1] : `receipt-${b._id}.pdf`;
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } else {
        const data = await res.json();
        if (data?.data?.receiptUrl) {
          window.open(data.data.receiptUrl, '_blank');
        } else if (data?.data?.verifyUrl) {
          window.open(data.data.verifyUrl, '_blank');
        } else {
          alert('Receipt not available.');
        }
      }
    } catch (e) {
      alert('Failed to fetch receipt');
    }
  };

  const handleRequestRefund = async (b) => {
    if (!canRefund(b)) return;
    if (!confirm('Request refund for this booking?')) return;
    try {
      const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';
      const res = await fetch(`${base}/bookings/${b._id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
      });
      const data = await res.json();
      if (data?.success) {
        alert('Refund requested.');
        handleRefresh();
      } else {
        alert(data?.message || 'Refund request failed');
      }
    } catch (e) {
      alert('Refund request failed');
    }
  };

  const statusVariant = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'paid':
        return 'default';
      case 'pending':
      case 'processing':
        return 'secondary';
      case 'failed':
      case 'cancelled':
      case 'refunded':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const parseLocalDate = (str) => {
    // Parse YYYY-MM-DD as local time to avoid timezone shift
    const [y, m, d] = (str || '').split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  };

  const inDateRange = (d) => {
    if (!d) return false;
    const date = d instanceof Date ? d : new Date(d);
    if (dateFrom) {
      const from = parseLocalDate(dateFrom);
      if (from && date < from) return false;
    }
    if (dateTo) {
      const to = parseLocalDate(dateTo);
      if (to) {
        to.setHours(23, 59, 59, 999); // inclusive end of day
        if (date > to) return false;
      }
    }
    return true;
  };

  const filteredBookings = bookings.filter((b) => {
    // Status filter
    const s = (b.status || '').toLowerCase();
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'paid' && s === 'paid') ||
      (statusFilter === 'refunded' && s === 'refunded') ||
      (statusFilter === 'pending' && s !== 'paid' && s !== 'refunded');

    // Date filter by selected field
    let targetDate = null;
    if (dateField === 'departure') targetDate = b?.departure?.date ? new Date(b.departure.date) : null;
    else if (dateField === 'paidAt') targetDate = b?.paidAt ? new Date(b.paidAt) : null;
    else if (dateField === 'createdAt') targetDate = b?.createdAt ? new Date(b.createdAt) : null;
    const matchesDate = (!dateFrom && !dateTo) || (targetDate && inDateRange(targetDate));

    return matchesStatus && matchesDate;
  });

  const total = filteredBookings.length;
  const paid = filteredBookings.filter(b => (b.status || '').toLowerCase() === 'paid').length;
  const refunded = filteredBookings.filter(b => (b.status || '').toLowerCase() === 'refunded').length;
  const pending = total - paid - refunded;

  if (loading) {
    return (
      <Card className="shadow-sm">
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary-600" />
            <CardTitle>Your Bookings</CardTitle>
          </div>
          <button onClick={handleRefresh} className="inline-flex items-center gap-1 text-sm px-3 py-1 rounded bg-neutral-100 hover:bg-neutral-200">
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-neutral-200 rounded w-1/3" />
            <div className="h-16 bg-neutral-100 rounded" />
            <div className="h-16 bg-neutral-100 rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!bookings.length) {
    return (
      <Card className="shadow-sm">
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary-600" />
            <CardTitle>Your Bookings</CardTitle>
          </div>
          <button onClick={handleRefresh} className="inline-flex items-center gap-1 text-sm px-3 py-1 rounded bg-neutral-100 hover:bg-neutral-200">
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>
        </CardHeader>
        <CardContent>
          <div className="text-center py-10">
            <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center">
              <Receipt className="w-6 h-6 text-neutral-400" />
            </div>
            <p className="text-neutral-700 font-medium">You have no bookings yet.</p>
            <p className="text-neutral-500 text-sm">Your reservations will appear here once you book a tour.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Receipt className="w-4 h-4 text-primary-600" />
          <h3 className="text-lg font-semibold">Your Bookings</h3>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-1 rounded-full bg-neutral-100 text-neutral-700">Total: {total}</span>
          <span className="px-2 py-1 rounded-full bg-primary-100 text-primary-700">Paid: {paid}</span>
          <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-800">Pending: {pending}</span>
          <span className="px-2 py-1 rounded-full bg-danger-100 text-danger-700">Refunded: {refunded}</span>
          <button onClick={handleRefresh} className="inline-flex items-center gap-1 text-sm px-3 py-1 rounded bg-neutral-100 hover:bg-neutral-200">
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-3 flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="block text-xs text-neutral-600 mb-1">Status</label>
          <div className="relative">
            <Filter className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-neutral-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-8 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs text-neutral-600 mb-1">Date Field</label>
          <select
            value={dateField}
            onChange={(e) => setDateField(e.target.value)}
            className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {/* <option value="departure">Departure date</option> */}
            {/* <option value="paidAt">Payment date</option> */}
            <option value="createdAt">Booking date</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-neutral-600 mb-1">From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-xs text-neutral-600 mb-1">To</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="pl-3 pr-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div className="sm:ml-auto">
          <button
            type="button"
            onClick={() => { setStatusFilter('all'); setDateField('departure'); setDateFrom(''); setDateTo(''); }}
            className="inline-flex items-center gap-1 px-3 py-2 border border-neutral-200 rounded-lg text-sm hover:bg-neutral-50"
          >
            <X className="w-4 h-4" /> Clear filters
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 max-h-[720px] overflow-y-auto pr-1">
        {filteredBookings.map((b) => (
          <Card key={b._id} className="shadow-sm border border-neutral-100 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold text-neutral-900">
                {b.departure?.package?.tour?.title || b.departure?.package?.tour?.name || 'Tour'}
                {" "}•{" "}
                <span className="text-neutral-600">{b.departure?.package?.tour?.destination?.name || 'Destination'}</span>
              </CardTitle>
              <Badge variant={statusVariant(b.status)} className="capitalize">{b.status}</Badge>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 text-sm">
                <div className="flex items-center px-2 py-1.5 rounded-md bg-neutral-50/60">
                  <span className="text-neutral-600 pl-2">Name</span>
                  <span className="font-medium text-neutral-900 pl-2">{b.name || '-'}</span>
                </div>
                <div className="flex items-center px-2 py-1.5 rounded-md bg-neutral-50/60">
                  <span className="text-neutral-600 pl-2">Email</span>
                  <span className="font-medium text-neutral-900 pl-2">{b.email || '-'}</span>
                </div>
                <div className="flex items-center px-2 py-1.5 rounded-md bg-neutral-50/60">
                  <span className="text-neutral-600 pl-2">Phone</span>
                  <span className="font-medium text-neutral-900 pl-2">{b.phone || '-'}</span>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                <div className="flex items-center justify-between p-2 rounded-lg border border-neutral-100">
                  <span className="inline-flex items-center gap-1 text-neutral-600"><Tag className="w-3.5 h-3.5" /> Package</span>
                  <span className="font-medium text-neutral-900">{b.departure?.package?.name}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg border border-neutral-100">
                  <span className="inline-flex items-center gap-1 text-neutral-600"><Calendar className="w-3.5 h-3.5" /> Departure</span>
                  <span className="font-medium text-neutral-900">{b.departure?.date ? new Date(b.departure.date).toLocaleDateString() : '-'}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg border border-neutral-100">
                  <span className="inline-flex items-center gap-1 text-neutral-600"><Calendar className="w-3.5 h-3.5" /> Duration</span>
                  <span className="font-medium text-neutral-900">{b.departure?.package?.duration || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg border border-neutral-100">
                  <span className="inline-flex items-center gap-1 text-neutral-600"><Users className="w-3.5 h-3.5" /> Travelers</span>
                  <span className="font-medium text-neutral-900">{b.travelers}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg border border-neutral-100">
                  <span className="inline-flex items-center gap-1 text-neutral-600"><Tag className="w-3.5 h-3.5" /> Ticket</span>
                  <span className="font-medium text-neutral-900">{b.ticketType}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg border border-neutral-100">
                  <span className="inline-flex items-center gap-1 text-neutral-600"><Tag className="w-3.5 h-3.5" /> Total</span>
                  <span className="font-bold text-neutral-900">{Number(b.totalAmount).toFixed(2)} ETB</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-3">
                <button
                  onClick={() => handleDownloadReceipt(b)}
                  className="inline-flex items-center gap-1 text-sm px-3 py-2 rounded-lg bg-info-600 text-white hover:bg-info-700 disabled:opacity-50"
                  disabled={b.status !== 'paid'}
                >
                  <Receipt className="w-4 h-4" /> Download receipt
                </button>
                <button
                  onClick={() => handleRequestRefund(b)}
                  className="inline-flex items-center gap-1 text-sm px-3 py-2 rounded-lg bg-danger-600 text-white hover:bg-danger-700 disabled:opacity-50"
                  disabled={!canRefund(b)}
                  title={!canRefund(b) ? 'Refunds available up to 3 days after payment' : ''}
                >
                  Request refund
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default BookingSummary;
