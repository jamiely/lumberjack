interface ScoreDisplayProps {
  score: number
  gameOver: boolean
  level?: number
}

export default function ScoreDisplay({ score, level }: ScoreDisplayProps) {
  return (
    <div>
      <div
        key={score}
        data-testid="score"
        style={{ 
          marginBottom: '10px', 
          fontSize: '48px',
          color: '#ffffff',
          fontWeight: 'bold',
          textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
          animation: score > 0 ? 'scorePop 0.15s ease-out' : undefined
        }}
      >
        {score}
      </div>
      {level !== undefined && level > 1 && (
        <div style={{
          fontSize: '20px',
          color: '#ffe14d',
          fontWeight: 'bold',
          textShadow: '2px 2px 3px rgba(0,0,0,0.7)'
        }}>
          {`LV ${level}`}
        </div>
      )}
      <style>{`
        @keyframes scorePop {
          0% { transform: scale(1.35); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  )
}
