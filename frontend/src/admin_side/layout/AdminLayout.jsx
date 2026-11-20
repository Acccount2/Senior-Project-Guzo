// AdminLayout renders the admin shell that pairs the sidebar with the header and the page content.

import React from 'react';
import { SidebarProvider, useSidebar } from '../context/SidebarContext';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';

// Lays out the sidebar and the content column and shifts the content based on the sidebar width.
const LayoutShell = ({ children }) => {
  const { isExpanded, isHovered } = useSidebar();
  const marginClass = (isExpanded || isHovered) ? 'lg:ml-[290px]' : 'lg:ml-[70px]';
  return (
    <div className="min-h-screen xl:flex bg-neutral-50 dark:bg-surfaceBlue">
      <div>
        <AdminSidebar />
      </div>
      <div className={`flex-1 transition-all duration-300 ease-in-out ${marginClass}`}>
        <AdminHeader />
        <div className="p-4 mx-auto max-w-screen-2xl md:p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

// Wraps the admin pages with the sidebar provider so the layout state is shared.
const AdminLayout = ({ children }) => {
  return (
    <SidebarProvider>
      <LayoutShell>{children}</LayoutShell>
    </SidebarProvider>
  );
};

export default AdminLayout;
