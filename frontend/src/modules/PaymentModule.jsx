import { useState } from 'react';
import { Header } from './components/Header.jsx';
import { BookingForm } from './components/BookingForm.jsx';
import { TravelerInfo } from './components/TravelerInfo.jsx';
import { PaymentSection } from './components/PaymentSection.jsx';
import { OrderSummary } from './components/OrderSummary.jsx';
import { Footer } from './components/Footer.jsx';

export default function App() {
  const [bookingData, setBookingData] = useState({
    destination: 'Lalibela',
    date: '',
    travelers: 1,
    ticketType: 'Adult',
    fullName: '',
    email: '',
    phone: '',
    paymentMethod: ''
  });

  const updateBookingData = (field, value) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Forms */}
          <div className="lg:col-span-2 space-y-8">
            <BookingForm 
              bookingData={bookingData} 
              updateBookingData={updateBookingData} 
            />
            <TravelerInfo 
              bookingData={bookingData} 
              updateBookingData={updateBookingData} 
            />
            <PaymentSection 
              bookingData={bookingData} 
              updateBookingData={updateBookingData} 
            />
          </div>
          
          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <OrderSummary bookingData={bookingData} />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}


