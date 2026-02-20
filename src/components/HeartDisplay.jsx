import React, { useState, useEffect } from 'react';

export default function HeartDisplay({ hearts = 5 }) {
  const [animatingIndex, setAnimatingIndex] = useState(null);

  useEffect(() => {
    // Animate when a heart is lost
    if (hearts < 5) {
      setAnimatingIndex(hearts);
      const timer = setTimeout(() => setAnimatingIndex(null), 600);
      return () => clearTimeout(timer);
    }
  }, [hearts]);

  const maxHearts = 5;

  return (
    <div className="flex gap-1 items-center">
      {Array.from({ length: maxHearts }).map((_, index) => (
        <div
          key={index}
          className={`text-2xl transition-transform duration-300 ${
            index === animatingIndex ? 'scale-125 animate-pulse' : 'scale-100'
          }`}
        >
          {index < hearts ? '❤️' : '🤍'}
        </div>
      ))}
    </div>
  );
}
