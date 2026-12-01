import React from 'react';
import { User, Heart, Settings, Shield, NotebookIcon, Map, NotebookPen, Sparkles } from 'lucide-react';

const tabs = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'recommended', label: 'Recommended for You', icon: Sparkles },
  // { id: 'preferences', label: 'Travel Preferences', icon: Settings },
  { id: 'favorites', label: 'My Wishlist', icon: Heart },
  { id: 'bookings', label: 'My Bookings', icon: NotebookIcon },
  { id: 'itinerary-builder', label: 'Itinerary Builder', icon: Map },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'testimonials', label: 'Send Feedback', icon: NotebookPen },
];

export const ProfileTabs = ({ activeTab, onTabChange }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-2">
      <nav className="space-y-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-primary-500 to-teal-600 text-white shadow-lg'
                  : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
              }`}
            >
              <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-white' : 'text-neutral-400'}`} />
              {tab.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default ProfileTabs;