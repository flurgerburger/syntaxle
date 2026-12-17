interface SyntaxleLogoProps {
  className?: string;
}

export function SyntaxleLogo({ className = 'h-8 w-8' }: SyntaxleLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="#16161B"
        stroke="#27272F"
        strokeWidth="2.5"
      />
      <rect x="6" y="6" width="52" height="52" rx="10" fill="#0F0F12" />
      <line x1="21" y1="9" x2="21" y2="55" stroke="#27272F" strokeWidth="2" />

      <text
        x="13.5"
        y="22.5"
        textAnchor="middle"
        fill="#9CA3AF"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize="9"
        fontWeight="700"
      >
        1
      </text>
      <text
        x="13.5"
        y="35"
        textAnchor="middle"
        fill="#9CA3AF"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize="9"
        fontWeight="700"
      >
        2
      </text>
      <text
        x="13.5"
        y="47.5"
        textAnchor="middle"
        fill="#FB7185"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize="9"
        fontWeight="700"
      >
        3
      </text>

      <rect
        x="25"
        y="15.5"
        width="16"
        height="7.5"
        rx="2.5"
        fill="#10B981"
        fillOpacity="0.28"
        stroke="#10B981"
        strokeWidth="1.2"
      />
      <rect
        x="43.5"
        y="15.5"
        width="10"
        height="7.5"
        rx="2.5"
        fill="#27272F"
        stroke="#3A3A46"
        strokeWidth="1.2"
      />

      <rect
        x="25"
        y="28"
        width="11"
        height="7.5"
        rx="2.5"
        fill="#F59E0B"
        fillOpacity="0.28"
        stroke="#F59E0B"
        strokeWidth="1.2"
      />
      <rect
        x="38.5"
        y="28"
        width="15"
        height="7.5"
        rx="2.5"
        fill="#10B981"
        fillOpacity="0.28"
        stroke="#10B981"
        strokeWidth="1.2"
      />

      <rect
        x="25"
        y="40.5"
        width="23"
        height="7.5"
        rx="2.5"
        fill="#10B981"
        fillOpacity="0.28"
        stroke="#10B981"
        strokeWidth="1.2"
      />
      <rect x="50.5" y="40.5" width="3" height="7.5" rx="1.2" fill="#E11D48" />
    </svg>
  );
}
