// Collapsible sidebar for the provider portal. It renders the navigation tree
// with expandable submenus, highlights the active route, and shows provider info.

import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  GridIcon,
  AnalyticsIcon,
  MapPinIcon,
  RouteIcon,
  PackageIcon,
  CalendarIcon,
  ChevronDownIcon,
  HorizontaLDots,
} from "../icons/index";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../../shared/context/AuthContext";

// Navigation entries with optional nested subitems.
const navItems = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    path: "/provider/dashboard",
  },
  {
    icon: <AnalyticsIcon />,
    name: "Analytics",
    path: "/provider/analytics",
  },
  {
    icon: <MapPinIcon />,
    name: "Destinations",
    subItems: [
      { name: "All Destinations", path: "/provider/destinations" },
      { name: "Add Destination", path: "/provider/destinations/create" },
      { name: "Categories", path: "/provider/categories" },
      { name: "Locations", path: "/provider/locations" },
    ],
  },
  {
    icon: <RouteIcon />,
    name: "Tours",
    subItems: [
      { name: "All Tours", path: "/provider/tours" },
      { name: "Add Tour", path: "/provider/tours/create" },
    ],
  },
  {
    icon: <PackageIcon />,
    name: "Packages",
    subItems: [
      { name: "All Packages", path: "/provider/packages" },
      { name: "Add Package", path: "/provider/packages/create" },
    ],
  },
  {
    icon: <CalendarIcon />,
    name: "Bookings",
    path: "/provider/bookings",
  },
];

// Renders the sidebar navigation and its expandable submenus.
const ProviderSidebar = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { user } = useAuth();
  const location = useLocation();

  // Track which submenu is open and the measured height of each submenu panel.
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [subMenuHeight, setSubMenuHeight] = useState({});
  const subMenuRefs = useRef({});

  // Check whether the given path matches the current route.
  const isActive = useCallback(
    (path) => location.pathname === path,
    [location.pathname]
  );

  // Open the submenu that contains the currently active route.
  useEffect(() => {
    let submenuMatched = false;
    ["main"].forEach((menuType) => {
      const items = navItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType,
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [location, isActive]);

  // Measure the open submenu so its height can be animated.
  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  // Open a submenu or close it when the same one is clicked again.
  const handleSubmenuToggle = (index, menuType) => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  // Render a list of navigation entries with their nested submenus.
  const renderMenuItems = (items, menuType) => (
    <ul className="flex flex-col gap-3">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "bg-primary-100 text-primary-700 shadow-sm"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
              } ${
                !isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "lg:justify-start"
              }`}
            >
              <span
                className={`flex-shrink-0 ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "text-primary-600"
                    : "text-neutral-500 group-hover:text-neutral-700"
                }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="ml-3 truncate">{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-4 h-4 transition-transform duration-200 ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "rotate-180 text-primary-500"
                      : ""
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav.path}
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group ${
                  isActive(nav.path)
                    ? "bg-primary-100 text-primary-700 shadow-sm"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                } ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "lg:justify-start"
                }`}
              >
                <span
                  className={`flex-shrink-0 ${
                    isActive(nav.path)
                      ? "text-primary-600"
                      : "text-neutral-500 group-hover:text-neutral-700"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="ml-3 truncate">{nav.name}</span>
                )}
              </Link>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-8">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      className={`block px-4 py-2 text-sm rounded-lg transition-all duration-200 ${
                        isActive(subItem.path)
                          ? "bg-primary-50 text-primary-600 font-medium"
                          : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
                      }`}
                    >
                      {subItem.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen bg-white border-r border-neutral-200 transition-all duration-300 ease-in-out ${
        isExpanded || isMobileOpen
          ? "w-[280px]"
          : isHovered
          ? "w-[280px]"
          : "w-[70px]"
      } ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex flex-col h-full">
        <div
          className={`flex items-center px-6 py-6 border-b border-neutral-200 ${
            !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
          }`}
        >
          <Link to="/provider" className="flex items-center">
            {isExpanded || isHovered || isMobileOpen ? (
              <div className="flex items-center">
                <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">E</span>
                </div>
                <span className="ml-3 text-xl font-bold text-neutral-900">
                  Guzo Provider
                </span>
              </div>
            ) : (
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">E</span>
              </div>
            )}
          </Link>
        </div>

        <div className="flex-1 px-4 py-6 overflow-y-auto">
          <nav className="space-y-8">
            <div>
              <h3
                className={`px-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider ${
                  !isExpanded && !isHovered
                    ? "lg:flex lg:justify-center"
                    : "block"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Management"
                ) : (
                  <HorizontaLDots className="w-6" />
                )}
              </h3>
              <div className="mt-4">
                {renderMenuItems(navItems, "main")}
              </div>
            </div>
          </nav>
        </div>

        {(isExpanded || isHovered || isMobileOpen) && (
          <div className="px-6 py-4 border-t border-neutral-200">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-neutral-300 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-neutral-600">
                  {user?.firstName?.[0] || "P"}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-neutral-700">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-neutral-500">Provider</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default ProviderSidebar;
