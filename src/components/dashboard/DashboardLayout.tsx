import React, { ReactNode } from 'react';
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileNavigation from "./MobileNavigation";

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex bg-zinc-50">
      <Sidebar />
      <MobileNavigation />
      
      <main className="flex-1 min-w-0">
        <Header />
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;