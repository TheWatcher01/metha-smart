/**
 * Composant Loader - Spinner de chargement
 */
import React from 'react';

export function Loader({ size = 'md', text = '' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-4',
    lg: 'h-12 w-12 border-4',
    xl: 'h-16 w-16 border-4'
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`animate-spin rounded-full border-gray-200 border-t-green-500 ${sizes[size]}`}
      />
      {text && (
        <p className="text-sm text-gray-500">{text}</p>
      )}
    </div>
  );
}

export function PageLoader({ text = 'Chargement...' }) {
  return (
    <div className="min-h-[400px] flex items-center justify-center">
      <Loader size="lg" text={text} />
    </div>
  );
}

export function InlineLoader({ text = '' }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Loader size="sm" />
      {text && <span className="text-sm text-gray-500">{text}</span>}
    </span>
  );
}

export default Loader;
