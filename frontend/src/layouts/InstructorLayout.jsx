import React from "react";
import { Outlet } from "react-router-dom";
import InstructorNavbar from "../layout/InstructorNavbar";
import InstructorSidebar from "../layout/InstructorSidebar";

export const InstructorLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100">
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
