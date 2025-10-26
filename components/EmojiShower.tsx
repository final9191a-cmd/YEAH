import React, { useState, useEffect } from 'react';

interface EmojiShowerProps {
  emoji: string | null;
  keyTrigger: string; // To re-trigger the effect on the same emoji
}

interface EmojiParticle {
  id: number;
  containerStyle: React.CSSProperties;
  emojiStyle: React.CSSProperties;
  char: string;
}

export const EmojiShower: React.FC<EmojiShowerProps> = ({ emoji, keyTrigger }) => {
  const [particles, setParticles] = useState<EmojiParticle[]>([]);

  useEffect(() => {
    if (!emoji) {
      setParticles([]);
      return;
    }

    const newParticles = Array.from({ length: 15 }).map((_, i) => {
        const fontSizeRem = Math.random() * 1 + 0.5; // 0.5rem to 1.5rem
        const circleSizeRem = fontSizeRem * 1.6;

        return {
            id: Math.random() + i,
            char: emoji,
            containerStyle: {
                position: 'absolute',
                left: `${Math.random() * 90 + 5}%`,
                top: `${Math.random() * 20 - 30}%`,
                width: `${circleSizeRem}rem`,
                height: `${circleSizeRem}rem`,
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animationName: 'emoji-fall',
                animationDuration: `${Math.random() * 2 + 2.5}s`,
                animationDelay: `${Math.random() * 1}s`,
                animationTimingFunction: 'linear',
                animationFillMode: 'forwards',
            },
            emojiStyle: {
                fontSize: `${fontSizeRem}rem`,
                lineHeight: 1,
            }
        };
    });

    setParticles(newParticles);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emoji, keyTrigger]); 

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0" aria-hidden="true">
      {particles.map((p) => (
        <div key={p.id} style={p.containerStyle}>
            <span style={p.emojiStyle}>
                {p.char}
            </span>
        </div>
      ))}
    </div>
  );
};