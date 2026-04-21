'use client';
import React from 'react';

export const LogoTextComponent = () => {
  return (
    <div className="flex items-center gap-2">
      <img
        src="/aram-logo.png"
        alt="Aram Analytics"
        style={{ height: '33px', width: 'auto', maxWidth: 'full', objectFit: 'contain' }}
      />
    </div>
  );
};
