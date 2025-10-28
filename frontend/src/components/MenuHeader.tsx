'use client';

import { ArrowLeft, Search } from 'lucide-react';

interface MenuHeaderProps {
  onBack: () => void;
  onSearch: () => void;
  showVegOnly: boolean;
  onVegToggle: (value: boolean) => void;
}

export default function MenuHeader({
  onBack,
  onSearch,
  showVegOnly,
  onVegToggle,
}: MenuHeaderProps) {
  return (
    <div className="theme-header-bg theme-border border-b px-4 py-3 flex items-center justify-between sticky top-0 z-30">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="p-2 -ml-2 hover:opacity-80 rounded-full transition-colors"
      >
        <ArrowLeft className="w-6 h-6 theme-text-primary" />
      </button>

      {/* Veg Only Toggle */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium theme-text-secondary">Veg only</span>
        <button
          onClick={() => onVegToggle(!showVegOnly)}
          className={`relative w-11 h-6 rounded-full transition-colors ${
            showVegOnly ? 'bg-green-500' : 'bg-gray-300'
          }`}
        >
          <div
            className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
              showVegOnly ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Search Button */}
      <button
        onClick={onSearch}
        className="p-2 -mr-2 hover:opacity-80 rounded-full transition-colors"
      >
        <Search className="w-6 h-6" style={{ color: 'var(--theme-primaryColor)' }} />
      </button>
    </div>
  );
}

