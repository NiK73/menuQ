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
      className={`theme-header-bg shadow-sm theme-border border-b ${
        sticky ? 'sticky top-0 z-30' : ''
      }`}
    >
      <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
        {onBack && (
          <button
            onClick={onBack}
            className="p-2 hover:opacity-80 rounded-lg transition-colors flex-shrink-0"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6 theme-text-primary" />
          </button>
        )}
        <h1 className="text-xl font-bold theme-text-heading flex-1">{title}</h1>
        {rightAction && <div className="flex-shrink-0">{rightAction}</div>}
      </div>
    </header>
  );
}

