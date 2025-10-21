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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check size={32} className="text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{title}</h1>
        {subtitle && <p className="text-gray-600 mb-4">{subtitle}</p>}
        {highlightText && (
          <div className="text-3xl font-bold text-orange-500 mb-6">{highlightText}</div>
        )}
        {description && <p className="text-sm text-gray-500 mb-6">{description}</p>}
        {action && (
          <button
            onClick={action.onClick}
            className="w-full py-4 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors shadow-sm"
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
}

