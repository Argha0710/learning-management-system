import React, { forwardRef } from "react";

export const TextArea = forwardRef(
  ({ label, error, name, rows = 4, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full text-left">
        {label && (
          <label
            htmlFor={name}
            className="text-sm font-semibold text-slate-700 dark:text-slate-300"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          name={name}
          id={name}
          rows={rows}
          className={`px-3 py-2 border rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none transition-all focus:border-orange-500 focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-950/30 ${
            error ? "border-red-500 focus:border-red-500 focus:ring-red-100" : "border-slate-300 dark:border-slate-700"
          } ${className}`}
          {...props}
        />
        {error && (
          <span className="text-xs font-medium text-red-500">{error.message}</span>
        )}
      </div>
    );
  }
);

TextArea.displayName = "TextArea";
export default TextArea;
