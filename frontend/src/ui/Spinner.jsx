import React from "react";

export const Spinner = ({ size = "md", color = "orange", className = "" }) => {
  const sizes = {
    sm: "w-4 h-4 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  const colors = {
    orange: "border-orange-600 border-t-transparent",
    white: "border-white border-t-transparent",
    current: "border-current border-t-transparent",
    slate: "border-slate-500 border-t-transparent",
  };

  return (
    <div
      className={`animate-spin rounded-full ${sizes[size]} ${colors[color]} ${className}`}
      role="status"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};
export default Spinner;
