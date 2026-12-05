interface LevelBannerProps {
  level: number
}

/** Stamps LEVEL N across the tree for a moment each time the pace steps up. */
export default function LevelBanner({ level }: LevelBannerProps) {
  if (level < 2) return null
  return (
    <div
      key={level}
      data-testid="level-banner"
      style={{
        position: 'absolute',
        top: '230px',
        left: 0,
        right: 0,
        textAlign: 'center',
        zIndex: 20,
        pointerEvents: 'none',
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontWeight: 900,
        color: '#ffe14d',
        WebkitTextStroke: '3px #5a2a00',
        textShadow: '0 6px 0 #5a2a00, 0 0 24px rgba(255, 200, 0, 0.8)',
        animation: 'levelStamp 1.4s ease-out forwards'
      }}
    >
      <div style={{ fontSize: '64px', lineHeight: 1 }}>{`LEVEL ${level}`}</div>
      <div style={{ fontSize: '30px', marginTop: '8px', color: '#ffffff' }}>FASTER!</div>
      <style>{`
        @keyframes levelStamp {
          0% { transform: scale(2.4) rotate(-8deg); opacity: 0; }
          12% { transform: scale(0.92) rotate(-4deg); opacity: 1; }
          20% { transform: scale(1.06) rotate(-4deg); }
          28% { transform: scale(1) rotate(-4deg); }
          80% { transform: scale(1) rotate(-4deg); opacity: 1; }
          100% { transform: scale(1.15) rotate(-4deg) translateY(-30px); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
