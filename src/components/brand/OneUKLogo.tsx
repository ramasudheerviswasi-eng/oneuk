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

  const sizeConfig = {
    sm: {
      iconSize: "w-6 h-6 sm:w-7 sm:h-7",
      textSize: "text-base sm:text-lg",
      taglineSize: "text-[9px] sm:text-[9.5px]",
    },
    md: {
      iconSize: "w-7 h-7 sm:w-8 sm:h-8",
      textSize: "text-lg sm:text-xl",
      taglineSize: "text-[9.5px] sm:text-[10px]",
    },
    lg: {
      iconSize: "w-9 h-9 sm:w-11 sm:h-11",
      textSize: "text-2xl sm:text-3xl",
      taglineSize: "text-xs",
    },
  }[size];

  // Standalone Icon Variant (Used in PWA badges, avatars, quick icons)
  if (variant === "icon") {
    return (
      <div
        className={`relative aspect-square rounded-full overflow-hidden shadow-xs border border-emerald-500/30 flex items-center justify-center bg-[#071F18] ${sizeConfig.iconSize} ${className}`}
      >
        <img
          src="/brand/oneuk-wheel-logo.png"
          alt="OneUK"
          className="w-full h-full object-cover scale-105"
        />
      </div>
    );
  }

  const isLeft = align === "left";

  return (
    <div
      className={`inline-flex flex-col ${
        isLeft ? "items-start text-left" : "items-center text-center"
      } ${className}`}
    >
      {/* Official Neon Wheel + ONEUK Wordmark Lockup */}
      <div className="flex items-center gap-1.5 sm:gap-2 select-none">
        {/* Neon Wheel Graphic */}
        <div
          className={`relative aspect-square rounded-full overflow-hidden flex-shrink-0 shadow-xs border border-emerald-400/30 bg-[#071F18] ${sizeConfig.iconSize}`}
        >
          <img
            src="/brand/oneuk-wheel-logo.png"
            alt="OneUK Neon Wheel"
            className="w-full h-full object-cover scale-105"
          />
        </div>

        {/* ONEUK Brand Typographic Lockup with Neon Lime Accent */}
        <div className="flex flex-col leading-none">
          <span
            className={`font-black tracking-tight ${sizeConfig.textSize} leading-none flex items-center ${
              isDark ? "text-white" : "text-[#073B2E]"
            }`}
          >
            ONE
            <span className="text-[#A3E635] drop-shadow-[0_0_8px_rgba(163,230,53,0.35)]">
              UK
            </span>
          </span>
        </div>
      </div>

      {/* Official Tagline */}
      {showTagline && (
        <span
          className={`font-bold tracking-tight mt-1 ${sizeConfig.taglineSize} ${
            isLeft ? "text-left" : "text-center w-full"
          } ${isDark ? "text-slate-300" : "text-[#0F2747]"}`}
        >
          Your Local Grocery, Ready for Pickup
        </span>
      )}

      {/* Official Subtext */}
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
