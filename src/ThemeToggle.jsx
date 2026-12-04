import React from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle({ theme, onToggle }) {
  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
  return (
    <button type="button" className="theme-toggle" onClick={onToggle} aria-label={label} title={label}>
      <span className={`theme-option${theme === 'light' ? ' active' : ''}`} aria-hidden="true"><Sun size={18}/></span>
      <span className={`theme-option${theme === 'dark' ? ' active' : ''}`} aria-hidden="true"><Moon size={18}/></span>
    </button>
  );
}
