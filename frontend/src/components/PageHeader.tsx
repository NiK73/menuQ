'use client';

import { ArrowLeft } from 'lucide-react';
import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: ReactNode;
  sticky?: boolean;
}

export default function PageHeader({
  title,
  onBack,
  rightAction,
  sticky = false,
}: PageHeaderProps) {
  return (
    <header
      className={`bg-white shadow-sm border-b border-gray-200 ${
        sticky ? 'sticky top-0 z-30' : ''
      }`}
    >
      <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
        {onBack && (
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6 text-gray-900" />
          </button>
        )}
        <h1 className="text-xl font-bold text-gray-900 flex-1">{title}</h1>
        {rightAction && <div className="flex-shrink-0">{rightAction}</div>}
      </div>
    </header>
  );
}

