export function BotAvatar({ className = "h-8 w-8" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/pifix-robot.svg"
      alt="PiFix assistant"
      className={`${className} rounded-xl object-contain`}
      draggable={false}
    />
  )
}

export function PioneerAvatar({ className = "h-8 w-8" }: { className?: string }) {
  const id = "pioneer-avatar"
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Pioneer">
      <defs>
        <linearGradient id={`${id}-outer`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffe9a8" />
          <stop offset="35%" stopColor="#d4af37" />
          <stop offset="70%" stopColor="#8b5e00" />
          <stop offset="100%" stopColor="#ffdd80" />
        </linearGradient>
        <linearGradient id={`${id}-inner`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c9a2ff" />
          <stop offset="50%" stopColor="#6b2fcf" />
          <stop offset="100%" stopColor="#3a1670" />
        </linearGradient>
        <radialGradient id={`${id}-face`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f1edf9" />
        </radialGradient>
        <linearGradient id={`${id}-pi`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8a4fe0" />
          <stop offset="100%" stopColor="#4c1f99" />
        </linearGradient>
        <path id={`${id}-arc`} d="M 11 40 A 21 21 0 0 0 53 40" />
      </defs>

      <circle cx="32" cy="32" r="31" fill={`url(#${id}-outer)`} />
      <circle cx="32" cy="32" r="27.5" fill={`url(#${id}-inner)`} />
      <circle cx="32" cy="32" r="27.5" fill="none" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1" />
      <circle cx="32" cy="29" r="20.5" fill={`url(#${id}-face)`} />
      <circle cx="32" cy="29" r="20.5" fill="none" stroke="#d4af37" strokeOpacity="0.4" strokeWidth="0.8" />

      <text
        x="32"
        y="35"
        textAnchor="middle"
        fontSize="22"
        fontWeight="800"
        fill={`url(#${id}-pi)`}
        fontFamily="Georgia, 'Times New Roman', serif"
      >
        π
      </text>

      <text fontSize="7.2" fontWeight="700" letterSpacing="1.5" fill="#1a1a1a" fontFamily="Arial, sans-serif">
        <textPath href={`#${id}-arc`} startOffset="50%" textAnchor="middle">
          PIONEER
        </textPath>
      </text>

      <circle cx="32" cy="32" r="31" fill="none" stroke="#ffffff" strokeOpacity="0.15" strokeWidth="0.6" />
    </svg>
  )
}
