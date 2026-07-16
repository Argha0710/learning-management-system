import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { BookOpen, User, LogOut, Sun, Moon } from "lucide-react";

export const InstructorNavbar = () => {
  const { currentUser, logout, theme, toggleTheme } = useContext(AppContext);

  return (
    <header 
      className="glass-panel sticky top-0 z-50 px-6 py-3 border-t-0 border-l-0 border-r-0 rounded-none flex items-center justify-between"
      style={{
        background: 'var(--bg-card)',
        borderColor: 'var(--border-color)',
        backdropFilter: 'var(--glass-blur)'
      }}
    >
      <div className="flex items-center gap-2">
        <BookOpen className="text-[var(--primary)] w-7 h-7" />
        <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">
          AetherLMS
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 border border-[var(--border-color)] rounded-full hover:bg-[var(--bg-secondary)] transition-colors"
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? (
            <Moon className="w-5 h-5 text-[var(--text-muted)]" />
          ) : (
            <Sun className="w-5 h-5 text-[var(--text-main)]" />
          )}
        </button>

        {/* User profile dropdown info */}
        {currentUser && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 border border-[var(--primary-light)] bg-[var(--primary-light)] px-3 py-1.5 rounded-full">
              <User className="w-4 h-4 text-[var(--primary)]" />
              <span className="text-xs font-semibold text-[var(--text-main)]">
                {currentUser.name}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-[var(--primary)] text-white">
                Instructor
              </span>
            </div>

            <button
              onClick={logout}
              className="p-2 border border-[var(--border-color)] rounded-full hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
export default InstructorNavbar;
