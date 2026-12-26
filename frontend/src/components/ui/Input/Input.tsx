import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

import "./Input.css";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  id,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;

  return (
    <div className="frigo-input-field">
      {label && (
        <label htmlFor={inputId} className="frigo-input-label">
          {label}
        </label>
      )}

      <div
        className={`frigo-input-wrapper ${
          error ? "frigo-input-wrapper--error" : ""
        }`}
      >
        {leftIcon && <span className="frigo-input-icon">{leftIcon}</span>}

        <input
          {...props}
          id={inputId}
          className={`frigo-input ${className}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? descriptionId : undefined}
        />

        {rightIcon && <span className="frigo-input-icon">{rightIcon}</span>}
      </div>

      {(error || helperText) && (
        <span
          id={descriptionId}
          className={error ? "frigo-input-error" : "frigo-input-helper"}
        >
          {error || helperText}
        </span>
      )}
    </div>
  );
}
