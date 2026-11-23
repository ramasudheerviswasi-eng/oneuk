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
  const isIconOnly = variant === "icon" || variant === "wheel";

  const markHeightClasses = {
    sm: "h-7 sm:h-8",
    md: "h-9 sm:h-10",
    lg: "h-12 sm:h-14",
  }[size];

  const textClasses = {
    sm: "text-base sm:text-lg",
    md: "text-lg sm:text-xl",
    lg: "text-2xl sm:text-3xl",
  }[size];

  const isLeft = align === "left";

  return (
    <div
      className={`inline-flex items-center gap-2 select-none ${
        isLeft ? "justify-start text-left" : "justify-center text-center"
      } ${className}`}
    >
      {/* Official Infinity Leaf Logo Mark */}
      <img
        src="/brand/infinity-leaf-mark.png?v=9"
        alt="OneUK"
        className={`${markHeightClasses} w-auto object-contain flex-shrink-0 drop-shadow-2xs`}
        loading="eager"
        decoding="async"
      />

      {!isIconOnly && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-black tracking-tight ${textClasses} ${
              isDark ? "text-white" : "text-[#073B2E]"
            }`}
          >
            OneUK
          </span>
          {showTagline && (
            <span
              className={`font-bold tracking-tight text-[9px] sm:text-[10px] mt-0.5 ${
                isDark ? "text-slate-300" : "text-slate-500"
              }`}
            >
              Local Groceries, Made Simple.
            </span>
          )}
        </div>
      )}

      {showSubtext && (
        <div
          className={`flex flex-col ${
            isLeft ? "items-start text-left" : "items-center text-center"
          } gap-1 mt-1`}
        >
          <div className="w-8 h-[2px] rounded-full bg-emerald-500" />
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
