import React, { useState } from "react";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileTabs } from "./ProfileTabs";
import { PersonalInfo } from "./PersonalInfo";
//import { TravelPreferences } from "./TravelPreferences";
import { FavoriteDestinations } from "./FavoriteDestinations";
import { SecuritySettings } from "./SecuritySettiings";
import {BookingSummary} from "./BookingSummary";
import ItineraryBuilder from '../../trip/pages/ItineraryBuilder';
import FeedbackForm from "./FeedbackForm";

export const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState("personal");

  const renderTabContent = () => {
    switch (activeTab) {
      case "personal":
        return <PersonalInfo />;
      case "preferences":
        return <TravelPreferences />;
      case "favorites":
        return <FavoriteDestinations />;
      case "bookings":
        return <BookingSummary />;
      case "itinerary-builder":
        return <ItineraryBuilder />;
      case "security":
        return <SecuritySettings />;
        case "testimonials":
        return <FeedbackForm />;

      default:
        return <PersonalInfo />;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProfileHeader />
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />
          </div>
          <div className="lg:col-span-3">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;