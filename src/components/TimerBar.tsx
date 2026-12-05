import React from 'react'

interface TimerBarProps {
  timeRemaining: number
  maxTime: number
}

// The bar turns red and pulses only when time is actually short
const LOW_TIME_FRACTION = 0.3

export const TimerBar: React.FC<TimerBarProps> = ({ timeRemaining, maxTime }) => {
  const fraction = timeRemaining / maxTime
  const isLow = fraction < LOW_TIME_FRACTION
  
  return (
    <div
      data-testid="timer-bar"
      data-low={isLow}
      style={{
        width: '100%',
        height: '20px',
        backgroundColor: '#333',
        border: '2px solid #fff',
        animation: isLow ? 'timerPulse 0.4s ease-in-out infinite alternate' : undefined
      }}
    >
      <div style={{
        width: `${fraction * 100}%`,
        height: '100%',
        backgroundColor: isLow ? '#ff4444' : fraction < 0.6 ? '#ffcc33' : '#44ff44',
        transition: 'width 0.1s ease-out'
      }} />
      <style>{`
        @keyframes timerPulse {
          from { box-shadow: 0 0 0 rgba(255, 68, 68, 0); }
          to { box-shadow: 0 0 18px rgba(255, 68, 68, 0.9); }
        }
      `}</style>
    </div>
  )
}
