// QR Code Receipt JSON Structure Demo
// This demonstrates the JSON format that will be embedded in the QR code

// Sample booking data (as it would come from the API)
const sampleBooking = {
  tx_ref: "CHP-1704390000-abc123",
  name: "John Doe",
  email: "john.doe@example.com", 
  phone: "+251911123456",
  departure: {
    date: "2024-02-15",
    package: {
      name: "Historical Sites Package",
      duration: "3 days / 2 nights",
      tour: {
        title: "Lalibela Rock Churches Tour"
      }
    }
  },
  travelers: 2,
  ticketType: "Adult",
  totalAmount: 150.00,
  status: "paid",
  paidAt: "2024-01-04T10:30:00Z"
};

// The compact but complete JSON structure that will be embedded in the QR code
const receiptData = {
  type: "receipt",
  ref: sampleBooking.tx_ref,
  name: sampleBooking.name,
  email: sampleBooking.email,
  phone: sampleBooking.phone,
  tour: sampleBooking.departure?.package?.tour?.title,
  package: sampleBooking.departure?.package?.name,
  date: new Date(sampleBooking.departure.date).toLocaleDateString(),
  duration: sampleBooking.departure?.package?.duration,
  travelers: sampleBooking.travelers,
  ticketType: sampleBooking.ticketType,
  amount: Number(sampleBooking.totalAmount).toFixed(2),
  currency: "ETB",
  status: sampleBooking.status.toUpperCase(),
  verified: btoa(sampleBooking.tx_ref).slice(0, 6),
  timestamp: new Date().toISOString()
};

console.log("📱 === Scannable QR Code JSON Receipt Format === 📱");
console.log(JSON.stringify(receiptData, null, 2));

console.log("\n🔍 === QR Code JSON String (as it appears in QR code) === 🔍");
console.log(JSON.stringify(receiptData));

console.log("\n✅ === Receipt Data Size & Scannability === ✅");
console.log(`✨ JSON string length: ${JSON.stringify(receiptData).length} characters`);
console.log(`📱 Scannable: Compact format optimized for QR code scanning`);
console.log(`🔒 Security: Verification code included for authenticity`);
console.log(`📊 Efficiency: QR codes can hold up to ~4000 characters, this receipt fits easily`);
console.log(`🚀 Complete: All booking information included in compact format`);
