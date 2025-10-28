'use client';

import { ReactNode } from 'react';
import { ShoppingCart, Store, AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  type?: 'cart' | 'restaurant' | 'search' | 'custom';
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  fullScreen?: boolean;
}

export default function EmptyState({
  type = 'custom',
  title,
  description,
  icon,
  action,
  fullScreen = true,
}: EmptyStateProps) {
  const defaultIcons = {
    cart: <ShoppingCart size={48} className="mx-auto mb-4 opacity-50 theme-text-secondary" />,
    restaurant: <Store size={48} className="mx-auto mb-4 opacity-50 theme-text-secondary" />,
    search: <AlertCircle size={48} className="mx-auto mb-4 opacity-50 theme-text-secondary" />,
    custom: null,
  };

  const displayIcon = icon || defaultIcons[type];

  const content = (
    <div className="text-center">
      {displayIcon}
      <h1 className="text-2xl font-bold theme-text-heading mb-2">{title}</h1>
      {description && <p className="theme-text-secondary mb-6">{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="py-4 px-8 rounded-lg font-semibold transition-colors shadow-sm theme-button"
        >
          {action.label}
        </button>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen theme-bg flex items-center justify-center p-6">
        {content}
      </div>
    );
  }

  return <div className="py-12 text-center theme-text-secondary">{content}</div>;
}

