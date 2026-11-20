// Top bar for the provider layout. It exposes the sidebar toggles, quick create
// links, a notifications dropdown, and a user dropdown with sign out.

import { useState } from "react";
import { Link } from "react-router-dom";
import { MenuIcon, BellIcon, SearchIcon, UserCircleIcon, LogOutIcon } from "../icons/index";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../../shared/context/AuthContext";

// Renders the provider header with navigation and user controls.
const ProviderHeader = () => {
  const { toggleSidebar, toggleMobileSidebar } = useSidebar();
  const { user, logout } = useAuth();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Sign the current provider out of the session.
  const handleLogout = () => {
    logout();
  };

  return (
    <header className="bg-white border-b border-neutral-200 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={toggleMobileSidebar}
            className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 lg:hidden"
          >
            <MenuIcon />
          </button>

          <button
            onClick={toggleSidebar}
            className="hidden lg:block p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 ml-2"
          >
            <MenuIcon />
          </button>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden lg:flex items-center space-x-2">
            <Link
              to="/provider/destinations/create"
              className="px-3 py-2 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            >
              + Add Destination
            </Link>
            <Link
              to="/provider/tours/create"
              className="px-3 py-2 text-sm font-medium text-info-600 hover:bg-info-50 rounded-lg transition-colors"
            >
              + Add Tour
            </Link>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-neutral-500 hover:bg-neutral-100 rounded-lg relative"
            >
              <BellIcon />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-neutral-200 z-50">
                <div className="p-4 border-b border-neutral-200">
                  <h3 className="text-sm font-semibold text-neutral-900">Notifications</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  <div className="p-3 text-sm text-neutral-500">No new notifications.</div>
                </div>
                <div className="p-3 border-t border-neutral-200">
                  <Link
                    to="/provider/notifications"
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center space-x-2 p-2 rounded-lg hover:bg-neutral-100"
            >
              <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {user?.firstName?.[0] || "P"}
                </span>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-neutral-900">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-neutral-500">Provider</p>
              </div>
            </button>

            {showUserDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-neutral-200 z-50">
                <div className="p-2">
                  <hr className="my-2" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-3 py-2 text-sm text-danger-600 rounded-lg hover:bg-danger-50"
                  >
                    <LogOutIcon />
                    <span className="ml-2">Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default ProviderHeader;
