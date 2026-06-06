"use client";

import Sidebar from "@/components/Sidebar";
import { useState, createContext, useContext } from "react";

interface MainSidebarContextType {
  isMainSidebarOpen: boolean;
}

const MainSidebarContext = createContext<MainSidebarContextType>({
  isMainSidebarOpen: true,
});

export const useMainSidebar = () => useContext(MainSidebarContext);

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <MainSidebarContext.Provider value={{ isMainSidebarOpen: isSidebarOpen }}>
      <div className="flex h-screen overflow-hidden">
        <Sidebar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />
        <main
          className={`flex-1 h-screen overflow-y-auto transition-all duration-300 ${isSidebarOpen ? "lg:ml-[250px]" : "lg:ml-[100px]"
            }`}
        >
          {children}
        </main>
      </div>
    </MainSidebarContext.Provider>
  );
}
