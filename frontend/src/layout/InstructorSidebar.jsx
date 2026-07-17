import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, PlusCircle, BookOpen, FileText, User } from "lucide-react";

export const InstructorSidebar = () => {
  const links = [
    { to: "/instructor/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/instructor/course-creator", label: "Course Creator", icon: PlusCircle },
    { to: "/instructor/my-courses", label: "My Courses", icon: BookOpen },
    { to: "/instructor/articles", label: "Articles", icon: FileText },
    { to: "/instructor/profile", label: "My Profile", icon: User },
  ];

  return (
    <aside 
      className="w-64 flex flex-col justify-between p-4 h-[calc(100vh-65px)] sticky top-[65px] shrink-0"
      style={{
        borderRight: '1px solid var(--border-color)',
        background: 'var(--bg-card)',
        backdropFilter: 'var(--glass-blur)'
      }}
    >
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest px-3 mb-2">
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
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all hover:bg-[var(--primary-light)] hover:text-[var(--primary)] ${
                    isActive
                      ? "bg-[var(--primary-light)] text-[var(--primary)] border-l-4 border-[var(--primary)] rounded-l-none"
                      : "text-[var(--text-muted)]"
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

      <div className="border-t border-[var(--border-color)] pt-4 px-3 text-left">
        <p className="text-xs text-[var(--text-muted)]">Teacher Studio Workspace</p>
        <p className="text-[10px] text-[var(--text-muted)] mt-1">Version 1.0.0 Production</p>
      </div>
    </aside>
  );
};
export default InstructorSidebar;
