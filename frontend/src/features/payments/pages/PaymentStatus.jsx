import React, { useEffect, useMemo, useRef, useState } from "react";
import { chapaPaymentsApi, publicBookingsApi } from "../../../shared/api/api";
import { useNavigate, useSearchParams } from "react-router-dom";
import QRCode from "qrcode";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function PaymentStatus() {
  const [status, setStatus] = useState("verifying");
  const [booking, setBooking] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const verify = async () => {
      try {
        const txRefFromUrl = searchParams.get("tx_ref");
        const txRef = txRefFromUrl || localStorage.getItem("last_tx_ref");
        if (!txRef) {
          setStatus("unknown");
          return;
        }
        const res = await chapaPaymentsApi.verify(txRef);
        const s = res?.data?.status;
        if (s === "success") setStatus("paid");
        else setStatus("failed");

        // Load booking for receipt
        try {
          const bRes = await publicBookingsApi.getByTxRef(txRef);
          if (bRes.success) {
            setBooking(bRes.data);
            
            // Create compact but beautiful JSON receipt data for QR code
            const receiptData = {
              type: "receipt",
              ref: bRes.data?.tx_ref || txRef,
              name: bRes.data?.name || 'N/A',
              email: bRes.data?.email || 'N/A',
              phone: bRes.data?.phone || 'N/A',
              tour: bRes.data?.departure?.package?.tour?.title || 'N/A',
              package: bRes.data?.departure?.package?.name || 'N/A',
              date: bRes.data?.departure?.date ? new Date(bRes.data.departure.date).toLocaleDateString() : 'N/A',
              duration: bRes.data?.departure?.package?.duration || 'N/A',
              travelers: bRes.data?.travelers || 0,
              ticketType: bRes.data?.ticketType || 'N/A',
              amount: bRes.data ? Number(bRes.data.totalAmount).toFixed(2) : '0.00',
              currency: "ETB",
              status: (bRes.data?.status || status).toUpperCase(),
              verified: btoa(txRef).slice(0, 6),
              timestamp: new Date().toISOString()
            };
            
           // Generate QR code with *beautified* JSON receipt data
          const qr = await QRCode.toDataURL(JSON.stringify(receiptData, null, 2), { // <-- MODIFICATION HERE: added null, 2 for indentation
           errorCorrectionLevel: 'M',
           margin: 1,
           width: 256
          });
           setQrDataUrl(qr);
          }
        } catch {}
      } catch (e) {
        setStatus("failed");
      }
    };
    verify();
  }, [searchParams]);

  useEffect(() => {
    const wantsPdf = searchParams.get('view') === 'pdf';
    const run = async () => {
      if (wantsPdf && status === 'paid' && booking && receiptRef.current) {
        const canvas = await html2canvas(receiptRef.current, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const imgProps = pdf.getImageProperties(imgData);
        const imageWidth = pageWidth - 20;
        const imageHeight = (imgProps.height * imageWidth) / imgProps.width;
        pdf.addImage(imgData, 'PNG', 10, 10, imageWidth, imageHeight);
        const url = pdf.output('bloburl');
        window.open(url, '_blank');
      }
    };
    run();
  }, [status, booking, searchParams]);

  const receiptRef = useRef(null);

  const subtotal = booking ? Number(booking.totalAmount) || 0 : 0;
  const feeRate = 0.20;
  const serviceFee = +(subtotal * feeRate).toFixed(2);
  const grandTotal = +(subtotal + serviceFee).toFixed(2);

  const handleDownload = async () => {
    if (!receiptRef.current) return;
    const canvas = await html2canvas(receiptRef.current, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgProps = pdf.getImageProperties(imgData);
    const imageWidth = pageWidth - 20; // margins
    const imageHeight = (imgProps.height * imageWidth) / imgProps.width;
    let y = 10;
    pdf.addImage(imgData, 'PNG', 10, y, imageWidth, imageHeight);
    pdf.save(`receipt-${booking?.tx_ref || 'payment'}.pdf`);
  };

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow p-6 print:shadow-none">
        <div ref={receiptRef}>
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-semibold">Payment {status === 'paid' ? 'Receipt' : 'Status'}</h1>
            <span className={`px-3 py-1 rounded text-sm ${status === 'paid' ? 'bg-success-100 text-success-700' : status === 'failed' ? 'bg-danger-100 text-danger-700' : 'bg-neutral-100 text-neutral-700'}`}>{status}</span>
          </div>

          {status === "verifying" && <p>Verifying payment...</p>}
          {status !== "verifying" && (
            <>
              <div className="grid grid-cols-1 gap-3 text-sm">
                <div key="tx_ref" className="flex justify-between"><span>Transaction Ref</span><span className="font-medium">{booking?.tx_ref || localStorage.getItem('last_tx_ref') || '-'}</span></div>
                <div key="name" className="flex justify-between"><span>Name</span><span className="font-medium">{booking?.name || '-'}</span></div>
                <div key="email" className="flex justify-between"><span>Email</span><span className="font-medium">{booking?.email || '-'}</span></div>
                <div key="phone" className="flex justify-between"><span>Phone</span><span className="font-medium">{booking?.phone || '-'}</span></div>
                {/* <div className="flex justify-between"><span>Destination</span><span className="font-medium">{booking?.departure?.package?.tour?.destination?.name || '-'}</span></div> */}
                <div key="tour" className="flex justify-between"><span>Tour</span><span className="font-medium">{booking?.departure?.package?.tour?.title || '-'}</span></div>
                <div key="package" className="flex justify-between"><span>Package</span><span className="font-medium">{booking?.departure?.package?.name || '-'}</span></div>
                <div key="departure_date" className="flex justify-between"><span>Departure Date</span><span className="font-medium">{booking?.departure?.date ? new Date(booking.departure.date).toLocaleDateString() : '-'}</span></div>
                <div key="duration" className="flex justify-between"><span>Duration</span><span className="font-medium">{booking?.departure?.package?.duration || '-'}</span></div>
                <div key="travelers" className="flex justify-between"><span>Travelers</span><span className="font-medium">{booking?.travelers || '-'}</span></div>
                <div key="ticket_type" className="flex justify-between"><span>Ticket Type</span><span className="font-medium">{booking?.ticketType || '-'}</span></div>
                <div key="service_fee" className="flex justify-between"><span>Service Fee (20%)</span><span className="font-medium">{booking ? serviceFee.toFixed(2) : '-'} ETB</span></div>
                <div key="total_amount" className="flex justify-between"><span>Total Amount</span><span className="font-semibold">{booking ? grandTotal.toFixed(2) : '-'} ETB</span></div>
                <div key="status" className="flex justify-between"><span>Status</span><span className="font-medium capitalize">{booking?.status || status}</span></div>
              </div>

              {qrDataUrl && (
                <div className="mt-6 flex flex-col items-center">
                  <div className="text-center mb-3">
                    <p className="text-sm font-semibold text-neutral-800 mb-1">🎫 Digital Receipt QR Code</p>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Scan to view complete receipt details<br/>
                      <span className="text-accent font-medium">✨ JSON format with all booking information</span>
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-neutral-200 shadow-sm">
                    <img 
                      src={qrDataUrl} 
                      alt="Receipt QR - Contains JSON receipt data" 
                      className="w-40 h-40"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {status !== 'verifying' && (
          <div className="mt-6 flex gap-3">
            <button className="px-4 py-2 bg-primary-600 text-white rounded" onClick={handleDownload}>Download</button>
            <button className="px-4 py-2 bg-neutral-800 text-white rounded" onClick={() => navigate("/profile")}>Go to Profile</button>
          </div>
        )}
      </div>
    </div>
  );
}
