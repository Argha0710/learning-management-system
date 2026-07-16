import React, { useState, useRef } from "react";
import { Upload, File, X } from "lucide-react";

export const FileUpload = ({
  label,
  accept,
  onChange,
  progress = null,
  error = null,
  value = null,
  onClear,
  className = "",
}) => {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && onChange) {
      onChange(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && onChange) {
      onChange(file);
    }
  };

  return (
    <div className={`flex flex-col gap-1 w-full text-left ${className}`}>
      {label && (
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </span>
      )}

      {value ? (
        <div className="flex items-center justify-between p-3 border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 overflow-hidden">
            <File className="w-5 h-5 text-orange-600 shrink-0" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
              {value.name || (typeof value === "string" ? value.split("/").pop() : "File selected")}
            </span>
          </div>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="text-slate-400 hover:text-red-500 transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/20 dark:hover:bg-slate-900/40 border-slate-300 dark:border-slate-700 hover:border-orange-500 cursor-pointer transition-all ${
            error ? "border-red-500" : ""
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
          />
          <Upload className="w-8 h-8 text-slate-400 mb-2" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Click to upload or drag & drop
          </p>
          {accept && (
            <p className="text-[10px] text-slate-400 mt-1">
              Accepted formats: {accept}
            </p>
          )}
        </div>
      )}

      {progress !== null && progress >= 0 && progress <= 100 && (
        <div className="w-full mt-2">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span>Uploading...</span>
            <span className="font-semibold">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-orange-600 h-full transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <span className="text-xs font-medium text-red-500">{error.message || error}</span>
      )}
    </div>
  );
};
export default FileUpload;
