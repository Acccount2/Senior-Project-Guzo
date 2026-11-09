import { Card, CardContent, CardHeader, CardTitle } from "./paymentUi/ui/card.jsx";
import { Label } from "./paymentUi/ui/label.jsx";
import { Button } from "./paymentUi/ui/button.jsx";
import { Badge } from "./paymentUi/ui/badge.jsx";
import { LockIcon, ShieldCheckIcon, LightbulbIcon } from "lucide-react";
import { accent, neutral, sky, white } from '../colors.js';

export function PaymentSection({ bookingData, updateBookingData }) {
  const TelebirrLogo = () => (
    <div className="flex items-center space-x-1">
      <LightbulbIcon className="w-4 h-4 text-yellow-500" />
      <span className="font-medium text-sm">Telebirr</span>
    </div>
  );

  const EthioPayLogo = () => (
    <div className="flex items-center">
      <span className="font-bold text-sm">EthioPay</span>
    </div>
  );

  const StripeLogo = () => (
    <div className="flex items-center">
      <span className="font-bold text-sm text-info-600">stripe</span>
    </div>
  );

  const VisaLogo = () => (
    <div className="flex items-center">
      <span className="font-bold text-sm text-info-800 bg-info-100 px-2 py-1 rounded">VISA</span>
    </div>
  );

  const MastercardLogo = () => (
    <div className="flex items-center space-x-1">
      <div className="flex -space-x-1">
        <div className="w-4 h-4 bg-danger-500 rounded-full"></div>
        <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
      </div>
    </div>
  );

  const paymentMethods = [
    { 
      id: 'telebirr', 
      name: 'Telebirr', 
      component: TelebirrLogo,
      description: 'Mobile payment'
    },
    {
      id: 'chapa',
      name: 'Chapa',
      component: () => <span className="font-bold text-sm">Chapa</span>,
      description: 'Ethiopian payments'
    },
    { 
      id: 'ethiopay', 
      name: 'EthioPay', 
      component: EthioPayLogo,
      description: 'Digital wallet'
    },
    { 
      id: 'stripe', 
      name: 'Stripe', 
      component: StripeLogo,
      description: 'Credit/Debit card'
    },
    { 
      id: 'visa', 
      name: 'Visa', 
      component: VisaLogo,
      description: 'Credit card'
    },
    { 
      id: 'mastercard', 
      name: 'Mastercard', 
      component: MastercardLogo,
      description: 'Credit card'
    }
  ];

  const handleConfirmPayment = async () => {
    try {
      const getTicketPrice = (type) => {
        const prices = { Adult: 50, Student: 35, Child: 25 };
        return prices[type] ?? 50;
      };
      const ticketPrice = getTicketPrice(bookingData.ticketType);
      const subtotal = ticketPrice * bookingData.travelers;
      const serviceFee = 2;
      const total = subtotal + serviceFee;
      const totalAmountCents = Math.round(total * 100);

      let endpoint = '/api/create-checkout-session';
      let body = {
        destination: bookingData.destination,
        ticketType: bookingData.ticketType,
        travelers: bookingData.travelers,
        date: bookingData.date,
        totalAmountCents,
      };
      if (bookingData.paymentMethod === 'chapa') {
        endpoint = '/api/chapa/initialize';
        body.currency = 'ETB';
        body.email = bookingData.email || 'test@example.com';
        const name = (bookingData.fullName || '').trim().split(' ');
        body.first_name = name[0] || 'Guest';
        body.last_name = name.slice(1).join(' ') || 'User';
      } else {
        body.currency = 'usd';
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok || !data?.url) {
        throw new Error(data?.error || 'Failed to start checkout');
      }
      window.location.href = data.url;
    } catch (err) {
      console.error(err);
      alert('Unable to start payment. Please try again.');
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="bg-gradient-to-r from-danger-50 to-success-50">
        <CardTitle className="text-2xl text-neutral-900">Payment</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Payment Methods */}
        <div className="space-y-4">
          <Label className="text-lg">Choose Payment Method</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {paymentMethods.map((method) => {
              const LogoComponent = method.component;
              return (
                <div key={method.id} className="relative">
                  <input
                    type="radio"
                    id={method.id}
                    name="paymentMethod"
                    value={method.id}
                    checked={bookingData.paymentMethod === method.id}
                    onChange={(e) => updateBookingData('paymentMethod', e.target.value)}
                    className="sr-only"
                  />
                  <label 
                    htmlFor={method.id} 
                    className="flex items-center justify-center h-12 px-3 border-2 rounded-lg cursor-pointer hover:bg-neutral-50 transition-colors"
                    style={{
                      borderColor: bookingData.paymentMethod === method.id ? accent : neutral[200],
                      backgroundColor: bookingData.paymentMethod === method.id ? sky[50] : white
                    }}
                  >
                    <LogoComponent />
                  </label>
                </div>
              );
            })}
          </div>
        </div>

        {/* Confirm & Pay Button */}
        <Button 
          onClick={handleConfirmPayment}
          className="w-full bg-accent hover:bg-accentDark text-white py-6 text-lg"
          size="lg"
        >
          Confirm & Pay
        </Button>

        {/* Security Indicators */}
        <div className="space-y-3 pt-4 border-t">
          <div className="flex items-center justify-center space-x-2 text-sm text-neutral-600">
            <LockIcon className="h-4 w-4" />
            <span>Secure Payment Powered by</span>
          </div>
          <div className="flex items-center justify-center space-x-2 flex-wrap">
            <Badge variant="outline" className="text-xs">Stripe</Badge>
            <Badge variant="outline" className="text-xs">Telebirr</Badge>
            <Badge variant="outline" className="text-xs">EthioPay</Badge>
          </div>
          <div className="flex items-center justify-center space-x-2 text-xs text-neutral-500">
            <ShieldCheckIcon className="h-4 w-4" />
            <span>Your payment information is secure and encrypted</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

