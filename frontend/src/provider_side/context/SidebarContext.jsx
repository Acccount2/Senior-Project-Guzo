// Sidebar state shared across the provider layout. It tracks whether the
// sidebar is expanded on desktop, open on mobile, and hovered while collapsed.

import React, { createContext, useContext, useState, useEffect } from 'react';

const SidebarContext = createContext(undefined);

// Hook that exposes the sidebar state and fails fast when used outside a provider.
export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
};

// Holds the sidebar state and shares it with every child component.
export const SidebarProvider = ({ children }) => {
  // Desktop expansion, mobile drawer visibility, and hover state.
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Close the mobile drawer whenever the viewport grows to desktop width.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Toggle the desktop sidebar expansion.
  const toggleSidebar = () => {
    setIsExpanded(prev => !prev);
  };

  // Toggle the mobile drawer.
  const toggleMobileSidebar = () => {
    setIsMobileOpen(prev => !prev);
  };

  const value = {
    isExpanded,
    isMobileOpen,
    isHovered,
    setIsExpanded,
    setIsMobileOpen,
    setIsHovered,
    toggleSidebar,
    toggleMobileSidebar,
  };

  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  );
};
