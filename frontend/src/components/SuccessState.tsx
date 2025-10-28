'use client';

import { Check } from 'lucide-react';

interface SuccessStateProps {
  title: string;
  subtitle?: string;
  highlightText?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function SuccessState({
  title,
  subtitle,
  highlightText,
  description,
  action,
}: SuccessStateProps) {
  return (
    <div className="min-h-screen theme-bg flex items-center justify-center p-6">
      <div className="max-w-md w-full theme-card-bg rounded-lg shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check size={32} className="text-green-600" />
        </div>
        <h1 className="text-2xl font-bold theme-text-heading mb-2">{title}</h1>
        {subtitle && <p className="theme-text-secondary mb-4">{subtitle}</p>}
        {highlightText && (
          <div className="text-3xl font-bold mb-6" style={{ color: 'var(--theme-primaryColor)' }}>{highlightText}</div>
        )}
        {description && <p className="text-sm theme-text-secondary mb-6">{description}</p>}
        {action && (
          <button
            onClick={action.onClick}
            className="w-full py-4 rounded-lg font-semibold transition-colors shadow-sm theme-button"
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
}

