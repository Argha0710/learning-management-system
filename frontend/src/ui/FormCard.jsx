import React from "react";

export const FormCard = ({ title, description, children, className = "" }) => {
  return (
    <div className={`glass-panel p-6 max-w-2xl mx-auto w-full text-left ${className}`}>
      {title && (
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
          {title}
        </h2>
      )}
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          {description}
        </p>
      )}
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
};
export default FormCard;
