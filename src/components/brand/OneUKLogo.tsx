import React from "react";

interface OneUKLogoProps {
  variant?: "default" | "dark" | "white" | "icon" | "wheel";
  showTagline?: boolean;
  showSubtext?: boolean;
  size?: "sm" | "md" | "lg";
  align?: "center" | "left";
  className?: string;
}

export function OneUKLogo({
  variant = "default",
  showTagline = false,
  showSubtext = false,
  size = "md",
  align = "center",
  className = "",
}: OneUKLogoProps) {
  const isDark = variant === "dark" || variant === "white";
  const isWheel = variant === "icon" || variant === "wheel";

  const heightClasses = {
    sm: isWheel ? "h-8 sm:h-9" : "h-7 sm:h-8",
    md: isWheel ? "h-10 sm:h-12" : "h-9 sm:h-10",
    lg: isWheel ? "h-14 sm:h-16" : "h-12 sm:h-14",
  }[size];

  const logoSrc = isWheel
    ? "/brand/oneuk-wheel-transparent.png"
    : "/brand/oneuk-wordmark-transparent.png";

  const isLeft = align === "left";

  return (
    <div
      className={`inline-flex flex-col ${
        isLeft ? "items-start text-left" : "items-center text-center"
      } ${className}`}
    >
      {/* Official Transparent ONEUK Logo Overlay (Zero green background, zero box) */}
      <img
        src={logoSrc}
        alt="ONEUK"
        className={`${heightClasses} w-auto object-contain select-none drop-shadow-sm`}
        loading="eager"
        decoding="async"
      />

      {/* Optional Tagline */}
      {showTagline && (
        <span
          className={`font-bold tracking-tight mt-1 text-[10px] sm:text-[11px] ${
            isLeft ? "text-left" : "text-center w-full"
          } ${isDark ? "text-slate-300" : "text-[#0F2747]"}`}
        >
          Your Local Grocery, Ready for Pickup
        </span>
      )}

      {/* Optional Subtext */}
      {showSubtext && (
        <div
          className={`flex flex-col ${
            isLeft ? "items-start text-left" : "items-center text-center"
          } gap-1 mt-1`}
        >
          <div className="w-8 h-[2px] rounded-full bg-[#A3E635]" />
          <span
            className={`text-[10px] font-semibold leading-tight ${
              isDark ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Local shops. Fresh groceries. Same day pickup.
          </span>
        </div>
      )}
    </div>
  );
}
