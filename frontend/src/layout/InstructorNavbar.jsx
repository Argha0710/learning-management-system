import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { BookOpen, User, LogOut, Sun, Moon } from "lucide-react";

export const InstructorNavbar = () => {
  const { currentUser, logout, theme, toggleTheme } = useContext(AppContext);

  return (
    <header className="glass-panel sticky top-0 z-50 px-6 py-3 border-t-0 border-l-0 border-r-0 rounded-none flex items-center justify-between bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <BookOpen className="text-orange-600 w-7 h-7" />
        <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
          AetherLMS
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 border border-slate-200 dark:border-slate-800 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? (
            <Moon className="w-5 h-5 text-slate-600" />
          ) : (
            <Sun className="w-5 h-5 text-slate-300" />
          )}
        </button>

        {/* User profile dropdown info */}
        {currentUser && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 border border-orange-200 dark:border-orange-950/40 bg-orange-50/50 dark:bg-orange-950/10 px-3 py-1.5 rounded-full">
              <User className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {currentUser.name}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-orange-600 text-white">
                Instructor
              </span>
            </div>

            <button
              onClick={logout}
              className="p-2 border border-slate-200 dark:border-slate-800 rounded-full hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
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
