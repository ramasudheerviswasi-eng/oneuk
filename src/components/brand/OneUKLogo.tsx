import React from "react";

interface OneUKLogoProps {
  variant?: "default" | "dark" | "white" | "icon";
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

  const heightClasses = {
    sm: "h-8 sm:h-9",
    md: "h-10 sm:h-12",
    lg: "h-14 sm:h-16",
  }[size];

  const isLeft = align === "left";

  return (
    <div
      className={`inline-flex flex-col ${
        isLeft ? "items-start text-left" : "items-center text-center"
      } ${className}`}
    >
      {/* Pure Neon Wheel Logo (Includes top location pin, zero dark square background, zero duplicate text) */}
      <img
        src="/brand/oneuk-wheel-transparent.png"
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
