"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function ValidatedField({
  id,
  label,
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  icon: Icon,
  type = "text",
  error,
  helperText,
  touched,
  required = true,
  rows = 4,
  multiline = false,
}) {
  const hasValue = typeof value === "string" && value.trim().length > 0;
  const showError = touched && Boolean(error);
  const showSuccess = touched && hasValue && !error;

  const baseClass =
    "input-base py-3 pr-10 pl-10" +
    (showError
      ? " border-red-300/55 bg-red-500/10 focus:border-red-300/55 focus:ring-red-400/20"
      : showSuccess
        ? " border-emerald-300/45 bg-emerald-500/5 focus:border-emerald-300/45 focus:ring-emerald-400/20"
        : "");

  const hintColor = showError
    ? "text-red-200"
    : showSuccess
      ? "text-emerald-200"
      : "text-gray-400";

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-gray-200">
        {label}
      </label>

      <div className="relative">
        {Icon ? (
          <span className="pointer-events-none absolute inset-y-0 left-3 inline-flex items-center text-gray-400">
            <Icon className="h-4 w-4" />
          </span>
        ) : null}

        {multiline ? (
          <textarea
            id={id}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            required={required}
            rows={rows}
            placeholder={placeholder}
            className={`${baseClass} resize-y min-h-[80px]`}
          />
        ) : (
          <input
            id={id}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            required={required}
            placeholder={placeholder}
            className={baseClass}
          />
        )}

        <span className="pointer-events-none absolute inset-y-0 right-3 inline-flex items-center">
          {showError ? (
            <AlertCircle className="h-4 w-4 text-red-300" />
          ) : showSuccess ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          ) : null}
        </span>
      </div>

      <p className={`text-xs ${hintColor}`}>{showError ? error : helperText}</p>
    </div>
  );
}
