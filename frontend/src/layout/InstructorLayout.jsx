import React from "react";
import { Outlet } from "react-router-dom";
import InstructorNavbar from "./InstructorNavbar";
import InstructorSidebar from "./InstructorSidebar";

export const InstructorLayout = () => {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-main)' }}>
      {/* Fixed top Navbar */}
      <InstructorNavbar />

      <div className="flex flex-1">
        {/* Fixed left Sidebar */}
        <InstructorSidebar />

        {/* Dynamic scrollable Main Content */}
        <main className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-65px)]">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
export default InstructorLayout;
