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
    cart: <ShoppingCart size={48} className="mx-auto mb-4 opacity-50 text-gray-400" />,
    restaurant: <Store size={48} className="mx-auto mb-4 opacity-50 text-gray-400" />,
    search: <AlertCircle size={48} className="mx-auto mb-4 opacity-50 text-gray-400" />,
    custom: null,
  };

  const displayIcon = icon || defaultIcons[type];

  const content = (
    <div className="text-center">
      {displayIcon}
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{title}</h1>
      {description && <p className="text-gray-600 mb-6">{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="py-4 px-8 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors shadow-sm"
        >
          {action.label}
        </button>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        {content}
      </div>
    );
  }

  return <div className="py-12 text-center text-gray-500">{content}</div>;
}

