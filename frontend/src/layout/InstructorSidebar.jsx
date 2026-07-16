import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, PlusCircle, BookOpen } from "lucide-react";

export const InstructorSidebar = () => {
  const links = [
    { to: "/instructor/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/instructor/course-creator", label: "Course Creator", icon: PlusCircle },
    { to: "/instructor/my-courses", label: "My Courses", icon: BookOpen },
  ];

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col justify-between p-4 h-[calc(100vh-65px)] sticky top-[65px] shrink-0">
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">
          Studio Navigation
        </span>
        <nav className="flex flex-col gap-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all hover:bg-orange-50 dark:hover:bg-orange-950/10 hover:text-orange-600 ${
                    isActive
                      ? "bg-orange-50 dark:bg-orange-950/10 text-orange-600 border-l-4 border-orange-600 rounded-l-none"
                      : "text-slate-600 dark:text-slate-400"
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-4 px-3 text-left">
        <p className="text-xs text-slate-400">Teacher Studio Workspace</p>
        <p className="text-[10px] text-slate-400 mt-1">Version 1.0.0 Production</p>
      </div>
    </aside>
  );
};
export default InstructorSidebar;
