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
  const logoSrc = isDark ? "/brand/oneuk-logo-white.png" : "/brand/oneuk-logo.png";

  const heightClasses = {
    sm: "h-6 sm:h-7",
    md: "h-7 sm:h-8",
    lg: "h-9 sm:h-11",
  }[size];

  if (variant === "icon") {
    return (
      <div
        className={`w-10 h-10 rounded-2xl bg-[#073B2E] flex items-center justify-center shadow-xs overflow-hidden ${className}`}
      >
        <img
          src="/brand/oneuk-logo-white.png"
          alt="OneUK"
          className="w-8 h-auto object-contain"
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
      {/* Exact official logo image matching user reference */}
      <img
        src={logoSrc}
        alt="OneUK - One You Know"
        className={`${heightClasses} w-auto object-contain select-none`}
      />

      {/* Official Tagline */}
      {showTagline && (
        <span
          className={`text-[9.5px] sm:text-[10px] font-black tracking-tight mt-0.5 ${
            isLeft ? "text-left" : "text-center w-full"
          } ${isDark ? "text-white/90" : "text-[#0F2747]"}`}
        >
          One You Know.
        </span>
      )}

      {/* Official Subtext */}
      {showSubtext && (
        <div
          className={`flex flex-col ${
            isLeft ? "items-start text-left" : "items-center text-center"
          } gap-1 mt-1`}
        >
          <div className="w-8 h-[2px] rounded-full bg-[#073B2E]" />
          <span
            className={`text-[10px] font-semibold leading-tight ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            Local shops. Fresh groceries. Your time back.
          </span>
        </div>
      )}
    </div>
  );
}
