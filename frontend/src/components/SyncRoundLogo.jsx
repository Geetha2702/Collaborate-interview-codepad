import React from 'react';

export const SyncRoundIcon = ({ size = 34, theme = 'dark' }) => {
  const isLight = theme === 'light';
  const ringIdA = isLight ? 'sr-loop-a-light' : 'sr-loop-a-dark';
  const ringIdB = isLight ? 'sr-loop-b-light' : 'sr-loop-b-dark';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        flexShrink: 0,
        filter: isLight
          ? 'drop-shadow(0 6px 14px rgba(79, 70, 229, 0.25))'
          : 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.2))',
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={ringIdA} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#243b55' : '#f2cfd4'} />
          <stop offset="100%" stopColor={isLight ? '#dd8c96' : '#dd8c96'} />
        </linearGradient>
        <linearGradient id={ringIdB} x1="52" y1="12" x2="12" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#c46b78' : '#dd8c96'} />
          <stop offset="100%" stopColor={isLight ? '#243b55' : '#b85f6d'} />
        </linearGradient>
      </defs>

      <ellipse
        cx="32"
        cy="32"
        rx="13.5"
        ry="22.5"
        transform="rotate(34 32 32)"
        stroke={`url(#${ringIdA})`}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <ellipse
        cx="32"
        cy="32"
        rx="13.5"
        ry="22.5"
        transform="rotate(-34 32 32)"
        stroke={`url(#${ringIdB})`}
        strokeWidth="4.6"
        strokeLinecap="round"
      />

      <path
        d="M21 23.5L10.5 32L21 40.5"
        stroke={isLight ? '#f9ecee' : '#243b55'}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M43 23.5L53.5 32L43 40.5"
        stroke={isLight ? '#f9ecee' : '#243b55'}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M21 23.5L10.5 32L21 40.5"
        stroke={isLight ? '#243b55' : '#fdf6f7'}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M43 23.5L53.5 32L43 40.5"
        stroke={isLight ? '#243b55' : '#fdf6f7'}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const SyncRoundLogo = ({
  iconSize = 34,
  fontSize = 18,
  showTagline = false,
  compact = false,
  theme = 'dark',
}) => {
  if (compact) {
    return <SyncRoundIcon size={iconSize} theme={theme} />;
  }

  const isLight = theme === 'light';

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <SyncRoundIcon size={iconSize} theme={theme} />
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <span
          style={{
            fontSize,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: isLight ? '#243b55' : '#fdf6f7',
          }}
        >
          Sync
          <span
            style={
              isLight
                ? { color: '#c46b78' }
                : { color: '#dd8c96' }
            }
          >
            Round
          </span>
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: 9.5,
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: isLight ? '#6e7f93' : '#e8cdd1',
              marginTop: 3,
            }}
          >
            Collaborative Coding &amp; Interviews
          </span>
        )}
      </span>
    </span>
  );
};

export default SyncRoundLogo;
