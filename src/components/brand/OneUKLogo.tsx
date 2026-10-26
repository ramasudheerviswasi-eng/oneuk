import React from "react";

interface OneUKLogoProps {
  variant?: "default" | "dark" | "white" | "icon";
  showTagline?: boolean;
  showSubtext?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function OneUKLogo({
  variant = "default",
  showTagline = false,
  showSubtext = false,
  size = "md",
  className = "",
}: OneUKLogoProps) {
  const isDark = variant === "dark";
  const isWhite = variant === "white";
  const isIcon = variant === "icon";

  const oneColor = isWhite ? "#FFFFFF" : isDark ? "#FFFFFF" : "#0F2747";
  const ukColor = isWhite ? "#FFFFFF" : "#0B8E3B";
  const veinColor = isWhite ? "#0B8E3B" : "#FFFFFF";
  const taglineColor = isWhite ? "rgba(255,255,255,0.9)" : isDark ? "#E2E8F0" : "#0F2747";
  const subtextColor = isWhite ? "rgba(255,255,255,0.75)" : isDark ? "#94A3B8" : "#4B5563";
  const dashColor = isWhite ? "#FFFFFF" : "#0B8E3B";

  // Square app icon variant (matching the brand board green squircle)
  if (isIcon) {
    return (
      <div
        className={`w-10 h-10 rounded-2xl bg-[#0B8E3B] flex items-center justify-center shadow-sm relative overflow-hidden flex-shrink-0 ${className}`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6"
        >
          {/* Stylized K with leaf */}
          <rect x="6" y="5" width="4.5" height="22" fill="#FFFFFF" rx="0.5" />
          <polygon points="10.5,16 14.5,16 23,27 18,27" fill="#FFFFFF" />
          <path
            d="M 10.5 16.5 C 10 11.5 14 6 25 5 C 26 13 18.5 19 10.5 16.5 Z"
            fill="#FFFFFF"
          />
          <path
            d="M 11.5 16 C 15 13 19 9.5 24 5.5"
            stroke="#0B8E3B"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  // Size scalers for the SVG logo
  const dimensions = {
    sm: { width: showSubtext ? 130 : 110, height: showSubtext ? 44 : showTagline ? 34 : 24 },
    md: { width: showSubtext ? 165 : 140, height: showSubtext ? 56 : showTagline ? 42 : 30 },
    lg: { width: showSubtext ? 230 : 195, height: showSubtext ? 78 : showTagline ? 58 : 42 },
  }[size];

  return (
    <div className={`inline-flex flex-col select-none ${className}`}>
      <svg
        viewBox={showSubtext ? "0 0 200 68" : showTagline ? "0 0 170 52" : "0 0 155 38"}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: dimensions.width, height: dimensions.height }}
        className="overflow-visible"
      >
        {/* "One" text in bold geometric font */}
        <text
          x="0"
          y="31"
          fontFamily="-apple-system, BlinkMacSystemFont, 'Montserrat', 'Segoe UI', Roboto, sans-serif"
          fontWeight="900"
          fontSize="36"
          fill={oneColor}
          letterSpacing="-0.035em"
        >
          One
        </text>

        {/* "U" text in brand green */}
        <text
          x="77"
          y="31"
          fontFamily="-apple-system, BlinkMacSystemFont, 'Montserrat', 'Segoe UI', Roboto, sans-serif"
          fontWeight="900"
          fontSize="36"
          fill={ukColor}
          letterSpacing="-0.035em"
        >
          U
        </text>

        {/* Letter "K" where the UPPER ARM IS AN ACTUAL ORGANIC LEAF */}
        <g transform="translate(103, 3)">
          {/* Vertical stem of K */}
          <rect x="0" y="3" width="6.5" height="25" rx="0.5" fill={ukColor} />

          {/* Lower diagonal leg of K */}
          <polygon
            points="5.5,15.5 11,15.5 22.5,28 15.5,28"
            fill={ukColor}
          />

          {/* Upper arm of K: The Leaf (replaces upper diagonal stroke) */}
          <path
            d="M 5.5 16 C 4.5 11 11 4 25 2.5 C 26 12 16.5 19 5.5 16 Z"
            fill={ukColor}
          />

          {/* White central vein inside the leaf */}
          <path
            d="M 7 15.5 C 11 12 16.5 8 23.5 3.5"
            stroke={veinColor}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </g>

        {/* Tagline: "One You Know." */}
        {showTagline && (
          <text
            x="64"
            y="46"
            textAnchor="middle"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            fontWeight="800"
            fontSize="9.5"
            fill={taglineColor}
            letterSpacing="-0.01em"
          >
            One You Know.
          </text>
        )}

        {/* Subtext and Green Dash (full brand board specification) */}
        {showSubtext && (
          <>
            {/* Centered green dash below "One You Know." */}
            <rect
              x="54"
              y="50"
              width="20"
              height="1.5"
              rx="0.75"
              fill={dashColor}
            />

            {/* Sub-tagline */}
            <text
              x="64"
              y="62"
              textAnchor="middle"
              fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
              fontWeight="600"
              fontSize="6"
              fill={subtextColor}
              letterSpacing="-0.01em"
            >
              Local shops. Fresh groceries. Your time back.
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
