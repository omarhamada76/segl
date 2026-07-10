import React from 'react';

export function LogoTextWhite({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 100 45" 
      className={className}
      aria-label="سجل"
    >
      <text 
        x="50" 
        y="32" 
        fontFamily="'IBM Plex Sans Arabic', 'system-ui', sans-serif" 
        fontWeight="bold" 
        fontSize="32" 
        fill="currentColor" 
        textAnchor="middle"
      >
        سجل
      </text>
    </svg>
  );
}
