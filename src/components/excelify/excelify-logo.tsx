export const ExcelifyLogo = ({ className }: { className?: string }) => (
    <svg
      className={className}
      viewBox="0 0 100 120" // Adjusted viewBox for the text below
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Excelify Logo"
    >
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'hsl(var(--primary))' }} />
          <stop offset="100%" style={{ stopColor: 'hsl(var(--accent))' }} />
        </linearGradient>
      </defs>
      <rect
        width="84"
        height="84"
        x="8"
        y="8"
        fill="hsl(var(--background))"
        stroke="hsl(var(--border))"
        strokeWidth="3"
        rx="8"
      />
      <g stroke="hsl(var(--border))" strokeWidth="2">
        <line x1="35" y1="8" x2="35" y2="92" />
        <line x1="65" y1="8" x2="65" y2="92" />
        <line x1="8" y1="35" x2="92" y2="35" />
        <line x1="8" y1="65" x2="92" y2="65" />
      </g>
      <circle cx="50" cy="50" r="18" fill="url(#grad1)" stroke="hsl(var(--accent-foreground))" strokeWidth="1.5" />
      <path
        d="M43 50 l5 5 l10 -10"
        fill="none"
        stroke="hsl(var(--accent-foreground))"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text 
        x="50" 
        y="110" 
        fontFamily="'PT Sans', sans-serif" 
        fontSize="10" 
        fill="hsl(var(--muted-foreground))" 
        textAnchor="middle">
        By Creatic-Technologies
      </text>
    </svg>
  );