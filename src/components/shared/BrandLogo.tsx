import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "light";
}

/**
 * Clean flat vector emblem for SiMustahik (BAZNAS Prov. Sumatera Utara).
 */
export function BrandLogo({ size = "md", variant = "default" }: BrandLogoProps) {
  const dim =
    size === "sm" ? "h-9 w-9" : size === "lg" ? "h-12 w-12" : "h-10 w-10";

  const bgFill = variant === "light" ? "#65A30D" : "#0A4627";
  const accentFill = variant === "light" ? "#FFFFFF" : "#84CC16";

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dim} shrink-0`}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill={bgFill} />
      {/* Arch / Dome frame */}
      <path
        d="M11 29V18.5C11 13.5294 15.0294 9.5 20 9.5C24.9706 9.5 29 13.5294 29 18.5V29"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Inner crescent / leaf motif */}
      <path
        d="M20 14.5C17.5 16.5 16.5 19.2 16.5 21.8C16.5 24.4 18.1 26.5 20 27.5C21.9 26.5 23.5 24.4 23.5 21.8C23.5 19.2 22.5 16.5 20 14.5Z"
        fill={accentFill}
      />
      {/* Base line */}
      <path
        d="M9 29H31"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
