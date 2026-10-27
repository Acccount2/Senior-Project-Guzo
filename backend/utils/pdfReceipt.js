import PDFDocument from "pdfkit";
import QRCode from "qrcode";

export async function generateBookingReceiptPDF(booking) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      // Header
      doc
        .fillColor("#065f46")
        .fontSize(22)
        .text("Explore Ethiopia", { align: "right" })
        .moveDown(0.2)
        .fontSize(12)
        .fillColor("#111827")
        .text("Booking Receipt", { align: "right" })
        .moveDown(1);

      // Title
      doc
        .fontSize(18)
        .fillColor("#111827")
        .text("Booking Confirmation", { align: "left" })
        .moveDown(0.5);

      // Booking metadata
      const paidAt = new Date(booking.paidAt || Date.now()).toLocaleString();
      doc
        .fontSize(12)
        .text(`Reference: ${booking.tx_ref}`)
        .text(`Paid At: ${paidAt}`)
        .text(`Status: ${booking.status}`)
        .moveDown(1);

      // Customer details
      doc
        .fontSize(14)
        .fillColor("#065f46")
        .text("Traveler Details")
        .moveDown(0.3)
        .fillColor("#111827")
        .fontSize(12)
        .text(`Name: ${booking.name || "Guest"}`)
        .text(`Email: ${booking.email || "-"}`)
        .text(`Phone: ${booking.phone || "-"}`)
        .moveDown(1);

      // Calculate totals to match frontend OrderSummary (service fee = 20% of subtotal)
      // Treat booking.totalAmount as the subtotal (ticket total before fee)
      const feeRate = 0.20;
      const subtotal = Number(booking.totalAmount) || 0;
      const serviceFee = subtotal * feeRate;
      const grandTotal = subtotal + serviceFee;

      // Booking details
      const tourTitle = booking?.departure?.tour?.title || "";
      const depDate = booking?.departure?.date
        ? new Date(booking.departure.date).toLocaleString()
        : "";
      doc
        .fontSize(14)
        .fillColor("#065f46")
        .text("Booking Details")
        .moveDown(0.3)
        .fillColor("#111827")
        .fontSize(12)
        .text(`Travelers: ${booking.travelers}`)
        .text(`Ticket Type: ${booking.ticketType}`)
        .text(`Subtotal: ${subtotal.toFixed(2)} ETB`)
        .text(`Service Fee: ${serviceFee.toFixed(2)} ETB`)
        .text(`Total: ${grandTotal.toFixed(2)} ETB`)
        .text(`Departure: ${depDate || "-"}${tourTitle ? ` - ${tourTitle}` : ""}`)
        .moveDown(2);

      // QR Code with booking info
      const qrPayload = {
        tx_ref: booking.tx_ref,
        name: booking.name,
        email: booking.email,
        phone: booking.phone,
        subtotal: Number(subtotal.toFixed(2)),
        serviceFee: Number(serviceFee.toFixed(2)),
        total: Number(grandTotal.toFixed(2)),
        paidAt,
        departure: booking?.departure?._id || undefined,
      };
      // Generate QR and embed
      const embedQR = async () => {
        try {
          const dataUrl = await QRCode.toDataURL(JSON.stringify(qrPayload), { width: 200, margin: 1 });
          const base64 = dataUrl.replace(/^data:image\/png;base64,/, "");
          const qrBuffer = Buffer.from(base64, "base64");
          doc
            .fontSize(14)
            .fillColor("#065f46")
            .text("Booking QR")
            .moveDown(0.3);
          doc.image(qrBuffer, { width: 140, align: "left" });
        } catch (e) {
          // If QR generation fails, fall back to printing JSON
          doc
            .fontSize(10)
            .fillColor("#6b7280")
            .text("QR generation failed; details:")
            .moveDown(0.3)
            .fillColor("#111827")
            .text(JSON.stringify(qrPayload));
        } finally {
          doc.end();
        }
      };

      // Defer finishing until QR is handled
      embedQR();
    } catch (err) {
      reject(err);
    }
  });
}
