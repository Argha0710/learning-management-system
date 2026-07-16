import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

export const Breadcrumb = ({ items = [] }) => {
  return (
    <nav className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium">
      <Link
        to="/instructor/dashboard"
        className="flex items-center gap-1 hover:text-orange-600 transition-colors"
      >
        <Home className="w-4 h-4" />
        <span className="hidden sm:inline">Instructor Portal</span>
      </Link>

      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-700" />
          {item.to ? (
            <Link
              to={item.to}
              className="hover:text-orange-600 transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-800 dark:text-slate-200 font-semibold">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
export default Breadcrumb;
