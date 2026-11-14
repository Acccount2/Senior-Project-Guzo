// src/pages/BookingPage.jsx
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { bookingsApi, chapaPaymentsApi } from "../../../shared/api/api";
import { BookingForm } from "../components/BookingForm";
import { OrderSummary } from "../components/OrderSummary";
import { TravelerInfo } from "../components/TravelerInfo";
import { useAuth } from "../../users/context/AuthContext";
import toast from 'react-hot-toast';

export default function BookingPage() {
  const { departureId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [departure, setDeparture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [bookingData, setBookingData] = useState({
    departure: departureId,
    ticketType: "Adult",
    travelers: 1,
    paymentStatus: "Not started",
    fullName: "",
    email: "",
    phone: ""
  });

  useEffect(() => {
    const fetchDeparture = async () => {
      try {
        setLoading(true);
        const res = await bookingsApi.getDepartureById(departureId);
        if (res.success) {
          setDeparture(res.data);
          // Initialize bookingData with info from departure, package, and tour
          setBookingData((prev) => ({
            ...prev,
            departure: res.data._id,
            // Pre-fill traveler info if user is logged in
            fullName: user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : "",
            email: user ? user.email || "" : "",
            phone: user ? user.phone || "" : "",
          }));
        } else {
          setError(res.message || "Failed to load departure details.");
          toast.error(res.message || "Failed to load departure details.");
        }
      } catch (err) {
        setError("Failed to load departure details.");
        toast.error("Failed to load departure details.");
        console.error("Failed to fetch departure", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDeparture();
  }, [departureId, user]);

  const updateBookingData = (field, value) => {
    setBookingData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePayment = async () => {
    if (!departure || !departure.package || !departure.tour) {
      toast.error("Departure details not fully loaded.");
      return;
    }
    if (bookingData.travelers <= 0) {
      toast.error("Number of travelers must be at least 1.");
      return;
    }
    if (bookingData.travelers > departure.slots_available) {
      toast.error(`Only ${departure.slots_available} slots available.`);
      return;
    }
    if (!bookingData.fullName?.trim() || !bookingData.email?.trim()) {
      toast.error("Please enter your full name and email.");
      return;
    }

    try {
      const unitPrice = Number(departure?.package?.price);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        toast.error("Invalid package price.");
        return;
      }
      const totalAmountCents = Math.round(unitPrice * Number(bookingData.travelers) * 100);
      const res = await chapaPaymentsApi.initialize({
        departureId: bookingData.departure,
        ticketType: bookingData.ticketType,
        travelers: bookingData.travelers,
        name: bookingData.fullName,
        phone: bookingData.phone,
        email: bookingData.email,
        totalAmountCents,
        returnUrl: (import.meta.env.VITE_PUBLIC_BASE_URL || window.location.origin) + "/payment-status",
      });

      if (res.url) {
        if (res.tx_ref) {
          try { localStorage.setItem('last_tx_ref', res.tx_ref); } catch {}
        }
        setBookingData((prev) => ({ ...prev, paymentStatus: "pending", tx_ref: res.tx_ref }));
        // Open checkout in a new tab so we can poll here
        const w = window.open(res.url, '_blank');
        if (!w) {
          window.location.href = res.url;
        }
        // Poll verify endpoint until paid/failed, then navigate to receipt
        const startTime = Date.now();
        const maxMs = 2 * 60 * 1000; // 2 minutes
        const interval = setInterval(async () => {
          try {
            const tx = res.tx_ref || localStorage.getItem('last_tx_ref');
            if (!tx) return;
            const v = await chapaPaymentsApi.verify(tx);
            const s = v?.data?.status;
            if (s === 'success') {
              clearInterval(interval);
              setBookingData((prev) => ({ ...prev, paymentStatus: 'paid' }));
              navigate(`/payment-status?tx_ref=${encodeURIComponent(tx)}`);
            } else if (s && s !== 'pending') {
              clearInterval(interval);
              setBookingData((prev) => ({ ...prev, paymentStatus: 'failed' }));
              navigate(`/payment-status?tx_ref=${encodeURIComponent(tx)}`);
            } else if (Date.now() - startTime > maxMs) {
              clearInterval(interval);
            }
          } catch (e) {
            // ignore transient errors and continue polling
          }
        }, 5000);
      }
    } catch (err) {
      console.error("Payment init failed", err);
      toast.error("Payment initialization failed.");
    }
  };

  if (loading) return <p>Loading booking page...</p>;
  if (error) return <p className="text-danger-500">Error: {error}</p>;
  if (!departure || !departure.package || !departure.tour) return <p>Departure details not found.</p>;

  return (
    <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto mt-20 p-4">
      <div className="space-y-6">
        <BookingForm 
          bookingData={bookingData} 
          updateBookingData={updateBookingData} 
          tour={departure.tour}
          selectedPackage={departure.package}
          departure={departure}
        />
        <TravelerInfo bookingData={bookingData} updateBookingData={updateBookingData} />
      </div>
      <div>
        <OrderSummary 
          bookingData={{ 
            ...bookingData, 
            tour: departure.tour, 
            selectedPackage: departure.package,
            departure: departure
          }} 
        />
        <button
          onClick={handlePayment}
          className="mt-4 w-full bg-success-600 text-white py-3 rounded-lg hover:bg-success-700"
          disabled={bookingData.travelers <= 0 || bookingData.travelers > departure.slots_available}
        >
          Confirm & Pay
        </button>
      </div>
    </div>
  );
}
