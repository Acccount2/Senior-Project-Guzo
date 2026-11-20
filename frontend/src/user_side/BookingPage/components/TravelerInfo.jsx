// Traveler information card. It renders controlled inputs for the traveler
// name, email and phone inside the booking form.
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/ui/vendor/paymentUi/ui/card.jsx";
import { Label } from "../../../shared/ui/vendor/paymentUi/ui/label.jsx";
import { Input } from "../../../shared/ui/vendor/paymentUi/ui/input.jsx";
import { UserIcon, MailIcon, PhoneIcon } from "lucide-react";

export function TravelerInfo({ bookingData, updateBookingData }) {
  return (
    <Card className="shadow-lg">
      <CardHeader className="bg-gradient-to-r from-yellow-50 to-danger-50">
        <CardTitle className="text-2xl text-neutral-900">Traveler Information</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid md:grid-cols-1 gap-6">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <div className="relative">
              <Input
                id="fullName"
                type="text"
                placeholder="Enter your full name"
                value={bookingData.fullName}
                onChange={(e) => updateBookingData('fullName', e.target.value)}
                className="pl-10"
              />
              <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={bookingData.email}
                  onChange={(e) => updateBookingData('email', e.target.value)}
                  className="pl-10"
                />
                <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+251 912 345 678"
                  value={bookingData.phone}
                  onChange={(e) => updateBookingData('phone', e.target.value)}
                  className="pl-10"
                />
                <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
