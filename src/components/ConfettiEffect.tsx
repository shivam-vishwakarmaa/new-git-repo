import React, { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  color: string;
  delay: number;
}

interface ConfettiEffectProps {
  trigger: boolean;
  onComplete?: () => void;
}

export function ConfettiEffect({ trigger, onComplete }: ConfettiEffectProps) {
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (trigger) {
      const pieces: ConfettiPiece[] = [];
      const colors = ['#fbbf24', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'];
      
      for (let i = 0; i < 50; i++) {
        pieces.push({
          id: i,
          x: Math.random() * window.innerWidth,
          y: -10,
          color: colors[Math.floor(Math.random() * colors.length)],
          delay: Math.random() * 2000,
        });
      }
      
      setConfetti(pieces);
      
      // Clear confetti after animation
      setTimeout(() => {
        setConfetti([]);
        onComplete?.();
      }, 3000);
    }
  }, [trigger, onComplete]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="absolute w-2 h-2 rounded"
          style={{
            left: piece.x,
            top: piece.y,
            backgroundColor: piece.color,
            animation: `confetti 3s linear forwards`,
            animationDelay: `${piece.delay}ms`,
          }}
        />
      ))}
    </div>
  );
}