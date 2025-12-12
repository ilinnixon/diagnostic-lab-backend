// src/components/Loader.tsx
import React from 'react';
import './loader.css'; // small css file included below

export default function Loader({ size = 36 }: { size?: number }) {
  return (
    <div className="loader" style={{ width: size, height: size }}>
      <svg viewBox="0 0 50 50" className="loader-svg">
        <circle cx="25" cy="25" r="20" fill="none" strokeWidth="5" />
      </svg>
    </div>
  );
}
