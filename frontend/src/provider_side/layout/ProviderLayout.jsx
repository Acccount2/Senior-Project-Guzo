import React from 'react';
import { SidebarProvider, useSidebar } from '../context/SidebarContext';
import ProviderSidebar from './ProviderSidebar';
import ProviderHeader from './ProviderHeader';

const LayoutShell = ({ children }) => {
  const { isExpanded, isHovered } = useSidebar();
  const marginClass = (isExpanded || isHovered) ? 'lg:ml-[290px]' : 'lg:ml-[70px]';
  return (
    <div className="min-h-screen xl:flex bg-neutral-50 dark:bg-surfaceBlue">
      <div>
        <ProviderSidebar />
      </div>
      <div className={`flex-1 transition-all duration-300 ease-in-out ${marginClass}`}>
        <ProviderHeader />
        <div className="p-4 mx-auto max-w-screen-2xl md:p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

const ProviderLayout = ({ children }) => {
  return (
    <SidebarProvider>
      <LayoutShell>{children}</LayoutShell>
    </SidebarProvider>
  );
};

export default ProviderLayout;
