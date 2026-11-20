// Order summary card. It shows the selected tour, package, departure date,
// traveler count and a price breakdown with a service fee.
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/vendor/paymentUi/ui/card.jsx";
import { Separator } from "../../../shared/ui/vendor/paymentUi/ui/separator.jsx";
import { Badge } from "../../../shared/ui/vendor/paymentUi/ui/badge.jsx";
import { MapPinIcon, CalendarIcon, UsersIcon } from "lucide-react";

export function OrderSummary({ bookingData }) {
  const { tour, selectedPackage, departure } = bookingData;

  if (!tour || !selectedPackage || !departure) {
    return (
      <Card className="shadow-lg sticky top-4">
        <CardHeader className="bg-gradient-to-r from-accent to-teal-600 text-white">
          <CardTitle className="text-xl">Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-neutral-600">Loading order details...</p>
        </CardContent>
      </Card>
    );
  }

  // Computes the subtotal, the service fee and the total from the package price
  const ticketPrice = selectedPackage.price || 0;
  const subtotal = ticketPrice * (bookingData.travelers || 1);
  const serviceFee = 20/100 * subtotal;
  const total = subtotal + serviceFee;

  // Formats a date string into a long readable date
  const formatDate = (dateString) => {
    if (!dateString) return "Select date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <Card className="shadow-lg sticky top-4">
      <CardHeader className="bg-gradient-to-r from-accent to-teal-600 text-white">
        <CardTitle className="text-xl">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="flex items-start space-x-3">
          <MapPinIcon className="h-5 w-5 text-accent mt-0.5" />
          <div>
            <p className="font-medium text-lg">{tour.destination?.name}</p>
            <p className="text-sm text-neutral-600">{tour.title} - {selectedPackage.name}</p>
            <p className="text-sm text-neutral-600">Price per person: {ticketPrice} ETB</p>
            <p className="text-sm text-neutral-600">Duration: {selectedPackage.duration || "N/A"}</p>
          </div>
        </div>

        <Separator />

        <div className="flex items-center space-x-3">
          <CalendarIcon className="h-5 w-5 text-accent" />
          <div>
            <p className="font-medium">Departure Date</p>
            <p className="text-sm text-neutral-600">{formatDate(departure.date)}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <UsersIcon className="h-5 w-5 text-accent" />
          <div>
            <p className="font-medium">Travelers</p>
            <div className="flex items-center space-x-2">
              <p className="text-sm text-neutral-600">
                {bookingData.travelers} × {bookingData.ticketType}
              </p>
              <Badge variant="secondary" className="text-xs">
                {ticketPrice} ETB
              </Badge>
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-neutral-600">Subtotal</span>
            <span className="font-medium">{subtotal.toFixed(2)} ETB</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-600">Service Fee</span>
            <span className="font-medium">{serviceFee.toFixed(2)} ETB</span>
          </div>
          <Separator />
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-accent">{total.toFixed(2)} ETB</span>
          </div>
        </div>

        <div className="mt-6 p-4 bg-success-50 rounded-lg">
          <p className="text-sm text-success-800">
            <span className="font-medium">Free cancellation</span> up to 24
            hours before your tour
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
