import React from 'react';

export const SyncRoundIcon = ({ size = 34 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0, filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.2))' }}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="sr-loop-a" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#71717a" />
      </linearGradient>
      <linearGradient id="sr-loop-b" x1="52" y1="12" x2="12" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e4e4e7" />
        <stop offset="100%" stopColor="#52525b" />
      </linearGradient>
    </defs>

    <ellipse
      cx="32"
      cy="32"
      rx="13.5"
      ry="22.5"
      transform="rotate(34 32 32)"
      stroke="url(#sr-loop-a)"
      strokeWidth="4.6"
      strokeLinecap="round"
    />
    <ellipse
      cx="32"
      cy="32"
      rx="13.5"
      ry="22.5"
      transform="rotate(-34 32 32)"
      stroke="url(#sr-loop-b)"
      strokeWidth="4.6"
      strokeLinecap="round"
    />

    <path
      d="M21 23.5L10.5 32L21 40.5"
      stroke="#000000"
      strokeWidth="7.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M43 23.5L53.5 32L43 40.5"
      stroke="#000000"
      strokeWidth="7.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    <path
      d="M21 23.5L10.5 32L21 40.5"
      stroke="#ffffff"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M43 23.5L53.5 32L43 40.5"
      stroke="#ffffff"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SyncRoundLogo = ({ iconSize = 34, fontSize = 18, showTagline = false, compact = false }) => {
  if (compact) {
    return <SyncRoundIcon size={iconSize} />;
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <SyncRoundIcon size={iconSize} />
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <span
          style={{
            fontSize,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: '#ffffff',
          }}
        >
          Sync<span style={{ color: '#a1a1aa' }}>Round</span>
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: 9.5,
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#a1a1aa',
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
