// Booking details card. It shows read only tour and package fields plus a
// traveler counter and the ticket type selector inside the booking form.
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/vendor/paymentUi/ui/card.jsx";
import { Label } from "../../../shared/ui/vendor/paymentUi/ui/label.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../shared/ui/vendor/paymentUi/ui/select.jsx";
import { Input } from "../../../shared/ui/vendor/paymentUi/ui/input.jsx";
import { Button } from "../../../shared/ui/vendor/paymentUi/ui/button.jsx";
import { CalendarIcon, MinusIcon, PlusIcon } from "lucide-react";

export function BookingForm({ bookingData, updateBookingData, departure, selectedPackage, tour }) {
  // Available ticket types offered by the booking form
  const ticketTypes = [
    'Adult'
  ];

  // Adds one traveler without passing the group size or the free slots
  const incrementTravelers = () => {
    updateBookingData('travelers', Math.min(bookingData.travelers + 1, selectedPackage.maxGroupSize, departure.slots_available));
  };

  // Removes one traveler without dropping below a single traveler
  const decrementTravelers = () => {
    updateBookingData('travelers', Math.max(bookingData.travelers - 1, 1));
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="bg-gradient-to-r from-success-50 to-yellow-50">
        <CardTitle className="text-2xl text-neutral-900">Booking Details</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="tourName">Tour Name</Label>
            <Input
              id="tourName"
              type="text"
              value={tour.title}
              disabled
              className="bg-neutral-50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="packageName">Package Name</Label>
            <Input
              id="packageName"
              type="text"
              value={selectedPackage.name}
              disabled
              className="bg-neutral-50"
            />
          </div>

          <div className="space-y-2">
            <Label>Departure Date</Label>
            <div className="relative">
              <Input
                type="text"
                disabled
                value={new Date(departure.date).toLocaleDateString()}
                className="pl-10 bg-neutral-50"
              />
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Duration</Label>
            <Input
              type="text"
              disabled
              value={selectedPackage.duration || "N/A"}
              className="bg-neutral-50"
            />
          </div>

          <div className="space-y-2">
            <Label>Number of Travelers</Label>
            <div className="flex items-center space-x-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={decrementTravelers}
                disabled={bookingData.travelers <= 1}
              >
                <MinusIcon className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center font-medium">{bookingData.travelers}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={incrementTravelers}
                disabled={bookingData.travelers >= departure.slots_available}
              >
                <PlusIcon className="h-4 w-4" />
              </Button>
            </div>
            {departure.slots_available < selectedPackage.maxGroupSize && (
              <p className="text-sm text-danger-500">Only {departure.slots_available} slots remaining!</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="ticketType">Ticket Type</Label>
            <Select value={bookingData.ticketType} onValueChange={(value) => updateBookingData('ticketType', value)}
            disabled>
              <SelectTrigger>
                <SelectValue placeholder="Select ticket type" />
              </SelectTrigger>
              <SelectContent>
                {ticketTypes.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
