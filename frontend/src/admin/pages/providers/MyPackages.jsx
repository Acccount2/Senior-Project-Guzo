import React, { useState, useEffect } from 'react';
import { providerApi } from '../../../shared/api/api.js';
import { toast } from 'react-hot-toast';
import {
  Calendar, User, DollarSign, Hash, CheckCircle, Clock, Briefcase, Users, BarChart2, AlertCircle
} from 'lucide-react';

const LoadingSkeleton = () => (
  <div className="animate-pulse space-y-6">
    <div className="h-24 bg-neutral-100 rounded-xl border"></div>
    <div className="h-40 bg-neutral-100 rounded-xl border"></div>
    <div className="h-40 bg-neutral-100 rounded-xl border"></div>
  </div>
);

const StatsCard = ({ icon, title, value, change, changeType }) => (
  <div className="bg-white p-4 rounded-lg border border-neutral-200 flex-1">
    <div className="flex items-center">
      <div className="bg-info-100 text-info-600 p-2 rounded-full">{icon}</div>
      <div className="ml-4">
        <p className="text-sm text-neutral-500">{title}</p>
        <p className="text-2xl font-bold text-neutral-800">{value}</p>
      </div>
    </div>
  </div>
);

const BookingCard = ({ booking, index }) => (
  <div className={`bg-white/90 backdrop-blur border border-neutral-200 rounded-xl p-4 md:p-5 transition-all hover:shadow-lg hover:border-neutral-300 ${index % 2 === 1 ? 'md:bg-neutral-50/60' : ''}`}>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
      {/* Traveler Info */}
      <div className="space-y-1 md:border-r md:pr-4 min-w-0">
        <p className="font-semibold text-neutral-900 flex items-center"><User size={14} className="mr-2" />{booking.name}</p>
        <p className="text-neutral-500 truncate" title={booking.email}>{booking.email}</p>
        <p className="text-neutral-500">{booking.phone}</p>
      </div>
      {/* Booking Details */}
      <div className="space-y-2 md:border-r md:px-4 min-w-0">
        <div className="flex items-center gap-2 text-neutral-600">
          <Users size={14} />
          <span>{booking.travelers} Traveler{booking.travelers > 1 ? 's' : ''}</span>
        </div>
        <div className="flex items-center gap-2 text-neutral-600">
          <Calendar size={14} />
          <span>Travel Date: {booking.departure?.date ? new Date(booking.departure.date).toLocaleDateString() : 'N/A'}</span>
        </div>
        <div className="flex items-center gap-2 text-neutral-600">
          <Clock size={14} />
          <span>Booked: {new Date(booking.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
      {/* Status & Financials */}
      <div className="space-y-2 md:pl-4">
        <div className="flex items-center gap-2">
          <CheckCircle size={14} className={booking.status === 'paid' ? 'text-primary-600' : booking.status === 'refunded' ? 'text-rose-600' : 'text-warning-600'} />
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize border ${booking.status === 'paid' ? 'text-primary-700 border-primary-200 bg-primary-50' : booking.status === 'refunded' ? 'text-rose-700 border-rose-200 bg-rose-50' : 'text-warning-700 border-warning-200 bg-warning-50'}`}>{booking.status}</span>
        </div>
        <div className="flex items-center gap-2 text-neutral-600">
          <DollarSign size={14} />
          <span>Total: {Number(booking.totalAmount || 0).toLocaleString()} ETB</span>
        </div>
        <div className="flex items-center gap-2 text-neutral-500">
          <Hash size={14} />
          <span className="truncate font-mono text-xs" title={booking.tx_ref}>Ref: {booking.tx_ref}</span>
        </div>
      </div>
    </div>
    {booking.departure && (
      <div className="mt-4 pt-4 border-t text-xs text-neutral-600 grid grid-cols-1 sm:grid-cols-2 gap-2">
        <span className="inline-flex items-center gap-2">Current Available Slots: <span className="font-medium text-neutral-900">{booking.departure.slots_available}</span></span>
        <span>Departure Status: <span className="font-medium capitalize">{booking.departure.status.replace('_', ' ')}</span></span>
      </div>
    )}
  </div>
);

const PackageDetails = ({ pkg }) => {
  const totalBookings = pkg.bookingCount;
  const totalRevenue = pkg.bookings.reduce((acc, b) => b.status === 'paid' ? acc + b.totalAmount : acc, 0);
  const totalTravelers = pkg.bookings.reduce((acc, b) => acc + b.travelers, 0);

  return (
    <div className="bg-white/95 backdrop-blur border border-neutral-200 rounded-2xl p-6 shadow-sm">
      <div className="mb-6 pb-6 border-b">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">{pkg.name}</h2>
        <p className="text-neutral-500 mt-1">Duration: {pkg.duration} • Price: {pkg.price?.toLocaleString()} ETB</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatsCard icon={<Briefcase size={20} className="text-primary-600" />} title="Total Bookings" value={totalBookings} />
        <StatsCard icon={<Users size={20} className="text-primary-600"/>} title="Total Travelers" value={totalTravelers} />
        <StatsCard icon={<DollarSign size={20} className="text-primary-600"/>} title="Total Revenue" value={`${totalRevenue.toLocaleString()} ETB`} />
      </div>

      <h3 className="text-lg font-semibold text-neutral-900 mb-3">Bookings</h3>
      {/* Column headers for better scanning on large screens */}
      <div className="hidden md:grid grid-cols-3 text-xs uppercase tracking-wider text-neutral-500 mb-2 px-1">
        <div>Traveler</div>
        <div>Trip Details</div>
        <div>Status & Payment</div>
      </div>
      <div className="space-y-3">
        {pkg.bookings && pkg.bookings.length > 0 ? (
          pkg.bookings.map((booking, index) => <BookingCard key={`${booking._id}-${index}`} booking={booking} index={index} />)
        ) : (
          <div className="text-center py-12 bg-neutral-50 rounded-2xl border-2 border-dashed">
            <p className="text-neutral-500">No bookings for this package yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const MyPackages = () => {
  const [packages, setPackages] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await providerApi.getMyPackagesWithBookings();
        if (res.success) {
          const packagesWithBookingCount = res.data.map(pkg => ({
            ...pkg,
            bookingCount: pkg.bookings.filter(b => b && b._id).length,
            bookings: pkg.bookings.filter(b => b && b._id)
          }));

          const sortedPackages = packagesWithBookingCount.sort((a, b) => b.bookingCount - a.bookingCount);
          
          setPackages(sortedPackages);

          if (sortedPackages.length > 0) {
            setSelectedPackage(sortedPackages[0]);
          }
        } else {
          toast.error(res.message || "Failed to load packages and bookings.");
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "An error occurred.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="max-w-screen-2xl mx-auto p-6 bg-gradient-to-b from-neutral-50 to-white min-h-screen">
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">My Packages & Bookings</h2>
        <p className="text-sm text-neutral-600 mt-2">View and manage all bookings associated with your packages.</p>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : packages.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 bg-white/95 backdrop-blur p-4 rounded-2xl border shadow-sm h-max sticky top-6">
            <h2 className="text-sm font-semibold mb-3 px-2 text-neutral-700">Your Packages ({packages.length})</h2>
            <div className="space-y-2">
              {packages.map(pkg => (
                <div 
                  key={pkg._id} 
                  onClick={() => setSelectedPackage(pkg)}
                  className={`p-3 rounded-lg cursor-pointer transition-all border ${
                    selectedPackage?._id === pkg._id 
                      ? 'bg-primary-600 text-white shadow-sm border-primary-600' 
                      : 'hover:bg-neutral-50 border-neutral-200'
                  }`}>
                  <p className="font-medium">{pkg.name}</p>
                  <p className={`text-xs ${selectedPackage?._id === pkg._id ? 'text-primary-50' : 'text-neutral-500'}`}>
                    {pkg.bookingCount} booking{pkg.bookingCount !== 1 && 's'}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-3">
            {selectedPackage ? (
              <PackageDetails pkg={selectedPackage} />
            ) : (
              <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed flex flex-col items-center justify-center">
                <AlertCircle size={48} className="text-neutral-400 mb-4" />
                <h3 className="text-xl font-semibold text-neutral-700">Select a Package</h3>
                <p className="text-neutral-500 mt-2">Choose a package from the list to view its details.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed">
          <h3 className="text-xl font-semibold text-neutral-700">No Packages Found</h3>
          <p className="text-neutral-500 mt-2">You have not created any packages yet.</p>
        </div>
      )}
    </div>
  );
}
;

export default MyPackages;
