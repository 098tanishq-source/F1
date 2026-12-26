import React from 'react';

export default function FlipText({ children, className = '' }) {
  const text = typeof children === 'string' ? children : '';

  if (!text) {
    return (
      <span className={`flip-wrap ${className}`}>
        <span className="flip-face flip-front">{children}</span>
        <span className="flip-face flip-back" aria-hidden="true">
          {children}
        </span>
      </span>
    );
  }

  const words = text.split(' ');
  const isSingleWord = words.length === 1;
  const tokens = isSingleWord ? Array.from(text) : words;
  const stepMs = isSingleWord ? 48 : 110;

  return (
    <span
      className={`flip-stagger${isSingleWord ? ' is-single' : ''} ${className}`}
      aria-label={text}
    >
      {tokens.map((tok, idx) => (
        <span
          key={`${tok}-${idx}`}
          className="flip-token"
          style={{ '--flip-delay': `${idx * stepMs}ms` }}
          aria-hidden="true"
        >
          <span className="flip-face flip-front">{tok}</span>
          <span className="flip-face flip-back">{tok}</span>
        </span>
      ))}
    </span>
  );
}