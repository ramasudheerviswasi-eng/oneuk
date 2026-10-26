import React from "react";

interface OneUKLogoProps {
  variant?: "default" | "dark" | "white" | "icon";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function OneUKLogo({
  variant = "default",
  showTagline = false,
  size = "md",
  className = "",
}: OneUKLogoProps) {
  // Color tokens from the official brand identity guide
  const isDark = variant === "dark";
  const isWhite = variant === "white";
  const isIcon = variant === "icon";

  const oneColor = isWhite ? "#FFFFFF" : isDark ? "#FFFFFF" : "#0F2747";
  const ukColor = isWhite ? "#FFFFFF" : "#0B8E3B";
  const leafColor = isWhite ? "#FFFFFF" : "#0B8E3B";
  const leafAccentColor = isWhite ? "rgba(255,255,255,0.7)" : "#A7D949";
  const taglineColor = isWhite ? "rgba(255,255,255,0.85)" : "#0F2747";

  const scaleClasses = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl sm:text-4xl",
  }[size];

  if (isIcon) {
    return (
      <div
        className={`w-10 h-10 rounded-2xl bg-[#0B8E3B] flex items-center justify-center shadow-md relative overflow-hidden flex-shrink-0 ${className}`}
      >
        <svg
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-7 h-7"
        >
          {/* Stylized White Leaf App Icon */}
          <path
            d="M22 6C12 6 7 15 7 26C7 31 10 37 16 38C22 39 37 36 37 18C37 10 32 6 22 6Z"
            fill="#FFFFFF"
          />
          <path
            d="M13 32C19 28 26 21 31 12"
            stroke="#0B8E3B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col ${className}`}>
      <div className={`flex items-baseline font-black tracking-tight leading-none ${scaleClasses}`}>
        {/* "One" */}
        <span style={{ color: oneColor }}>One</span>

        {/* "UK" with Integrated Organic Leaf Emblem */}
        <span className="relative inline-flex items-baseline" style={{ color: ukColor }}>
          <span>U</span>
          <span className="relative">
            K
            {/* Organic Brand Leaf atop the 'K' */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute -top-1.5 -right-2 w-3.5 h-3.5 sm:w-4 sm:h-4 pointer-events-none transform rotate-12"
            >
              <path
                d="M19.5 3C13.5 3 10.5 7.5 10.5 13C10.5 16.5 12.5 20 16.5 20.5C20.5 21 21 16 21 10C21 5.5 20.5 3 19.5 3Z"
                fill={leafColor}
              />
              <path
                d="M13.5 17C16 14 18 10 19.5 5"
                stroke={leafAccentColor}
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </span>
      </div>

      {/* "One You Know." Tagline */}
      {showTagline && (
        <span
          className="text-[10px] sm:text-xs font-bold tracking-tight mt-0.5"
          style={{ color: taglineColor }}
        >
          One You Know.
        </span>
      )}
    </div>
  );
}
