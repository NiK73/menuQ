'use client';

import { ShoppingCart } from 'lucide-react';

interface FloatingCartButtonProps {
  itemCount: number;
  onClick: () => void;
  show?: boolean;
}

export default function FloatingCartButton({
  itemCount,
  onClick,
  show = true,
}: FloatingCartButtonProps) {
  if (!show || itemCount === 0) return null;

  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 p-4 rounded-full shadow-lg hover:opacity-90 transition-colors z-40 animate-in fade-in slide-in-from-bottom-4 duration-300 theme-button"
      aria-label={`View cart with ${itemCount} items`}
    >
      <div className="relative">
        <ShoppingCart size={24} />
        <span 
          className="absolute -top-2 -right-2 text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center shadow-sm theme-card-bg"
          style={{ color: 'var(--theme-primaryColor)' }}
        >
          {itemCount}
        </span>
      </div>
    </button>
  );
}

