import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MenuIcon, BellIcon, SearchIcon, UserCircleIcon, LogOutIcon } from "../icons/index";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../../shared/context/AuthContext";
import { providerSideApi } from "../../shared/api/api.js";

const ProviderHeader = () => {
  const { toggleSidebar, toggleMobileSidebar } = useSidebar();
  const { user, logout } = useAuth();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [pendingFeedback, setPendingFeedback] = useState(0);

  const handleLogout = () => {
    logout();
  };

  // Poll pending testimonials count
  useEffect(() => {
    let mounted = true;
    const fetchCount = async () => {
      try {
        const res = await providerSideApi.testimonials.getAll({ status: 'pending' });
        const payload = res?.data ?? res;
        const list = Array.isArray(payload) ? payload : payload?.data;
        const count = Array.isArray(list) ? list.length : (payload?.count ?? 0);
        if (mounted) setPendingFeedback(Number(count) || 0);
      } catch (_) {
        // silent fail
      }
    };
    fetchCount();
    const id = setInterval(fetchCount, 30000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  return (
    <header className="bg-white border-b border-neutral-200 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center">
          {/* Mobile menu button */}
          <button
            onClick={toggleMobileSidebar}
            className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 lg:hidden"
          >
            <MenuIcon />
          </button>
          
          {/* Desktop sidebar toggle */}
          <button
            onClick={toggleSidebar}
            className="hidden lg:block p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 ml-2"
          >
            <MenuIcon />
          </button>

          {/* Search bar */}
          {/* <div className="hidden md:block ml-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon />
              </div>
              <input
                type="text"
                placeholder="Search destinations, tours, users..."
                className="pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent w-80"
              />
            </div>
          </div> */}
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Quick Actions */}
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

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-neutral-500 hover:bg-neutral-100 rounded-lg relative"
            >
              <BellIcon />
              {pendingFeedback > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center rounded-full bg-danger-600 text-white text-[10px] font-semibold">
                  {pendingFeedback > 99 ? '99+' : pendingFeedback}
                </span>
              )}
            </button>
            
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-neutral-200 z-50">
                <div className="p-4 border-b border-neutral-200">
                  <h3 className="text-sm font-semibold text-neutral-900">Notifications</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  <div className="p-3 hover:bg-neutral-50 border-b border-neutral-100 flex items-start gap-3">
                    <div className="w-2 h-2 mt-1.5 rounded-full bg-danger-500" />
                    <div className="flex-1">
                      <p className="text-sm text-neutral-900">Testimonials awaiting review</p>
                      <p className="text-xs text-neutral-500 mt-1">Pending items: <span className="font-medium text-neutral-700">{pendingFeedback}</span></p>
                    </div>
                    <Link to="/provider/testimonials" className="text-xs text-primary-600 hover:text-primary-700 font-medium">Open</Link>
                  </div>
                  {pendingFeedback === 0 && (
                    <div className="p-3 text-sm text-neutral-500">No pending feedback right now.</div>
                  )}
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

          {/* User dropdown */}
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
                  {/* <Link
                    to="/provider/profile"
                    className="flex items-center px-3 py-2 text-sm text-neutral-700 rounded-lg hover:bg-neutral-100"
                  >
                    <UserCircleIcon />
                    <span className="ml-2">Profile Settings</span>
                  </Link>
                  <Link
                    to="/provider/settings"
                    className="flex items-center px-3 py-2 text-sm text-neutral-700 rounded-lg hover:bg-neutral-100"
                  >
                    <span className="ml-2">Provider Settings</span>
                  </Link> */}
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
