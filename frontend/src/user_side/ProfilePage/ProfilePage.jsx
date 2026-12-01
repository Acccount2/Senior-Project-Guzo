import React, { useState } from "react";
import { ProfileHeader } from "./components/ProfileHeader";
import { ProfileTabs } from "./components/ProfileTabs";
import { PersonalInfo } from "./components/PersonalInfo";
import { FavoriteDestinations } from "./components/FavoriteDestinations";
import { RecommendedForYou } from "./components/RecommendedForYou";
import { SecuritySettings } from "./components/SecuritySettiings";
import {BookingSummary} from "./components/BookingSummary";
import ItineraryBuilder from '../ItineraryBuilder/ItineraryBuilder';
import FeedbackForm from "./components/FeedbackForm";

// Profile page shell. Renders the header, the tab navigation and the panel that matches the active tab.
export const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState("personal");

  // Maps the active tab id to the panel component that should be visible.
  const renderTabContent = () => {
    switch (activeTab) {
      case "personal":
        return <PersonalInfo />;
      case "recommended":
        return <RecommendedForYou />;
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
