'use client';

import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, TrendingUp, X } from 'lucide-react';
import MenuItemCard, { MenuItem } from './MenuItemCard';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  menuItems: MenuItem[];
  onAddItem: (item: MenuItem) => void;
  onUpdateQuantity?: (itemId: string, quantity: number) => void;
  getItemQuantity?: (itemId: string) => number;
}

export default function SearchModal({
  isOpen,
  onClose,
  menuItems,
  onAddItem,
  onUpdateQuantity,
  getItemQuantity,
}: SearchModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MenuItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Popular searches - can be dynamic from backend
  const popularSearches = ['Awesomosas', 'Biryani', 'Paneer', 'Burger', 'Pizza'];

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Search logic
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const results = menuItems.filter((item) =>
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.tags?.some((tag) => tag.toLowerCase().includes(query))
    );

    setSearchResults(results);
  }, [searchQuery, menuItems]);

  const handlePopularSearchClick = (search: string) => {
    setSearchQuery(search);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    inputRef.current?.focus();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 theme-card-bg z-50 flex flex-col">
      {/* Header with Search */}
      <div className="theme-header-bg theme-border border-b px-4 py-3 flex items-center gap-3">
        <button
          onClick={onClose}
          className="p-2 -ml-2 hover:opacity-80 rounded-full transition-colors flex-shrink-0"
        >
          <ArrowLeft className="w-6 h-6 theme-text-primary" />
        </button>

        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search items"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent theme-text-primary theme-bg theme-border border"
            style={{ 
              '--tw-ring-color': 'var(--theme-primaryColor)',
              '--tw-ring-opacity': '0.5'
            } as React.CSSProperties}
          />
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:opacity-80 rounded-full transition-colors"
            >
              <X className="w-5 h-5 theme-text-secondary" />
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {searchQuery === '' ? (
          // Empty State - Popular Searches
          <div className="px-4 py-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 theme-text-primary" />
              <h2 className="text-lg font-bold theme-text-heading">Popular searches</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {popularSearches.map((search) => (
                <button
                  key={search}
                  onClick={() => handlePopularSearchClick(search)}
                  className="px-4 py-2 hover:opacity-80 theme-text-secondary rounded-lg transition-colors"
                  style={{ backgroundColor: 'var(--theme-borderColor)' }}
                >
                  {search}
                </button>
              ))}
            </div>
          </div>
        ) : searchResults.length === 0 ? (
          // No Results
          <div className="px-4 py-12 text-center">
            <p className="theme-text-secondary text-lg">No items found for "{searchQuery}"</p>
            <p className="theme-text-secondary text-sm mt-2 opacity-70">Try searching for something else</p>
          </div>
        ) : (
          // Search Results
          <div className="px-4 py-4">
            {searchResults.map((item) => (
              <MenuItemCard 
                key={item.id} 
                item={item} 
                onAdd={onAddItem} 
                onUpdateQuantity={onUpdateQuantity}
                currentQuantity={getItemQuantity?.(item.id) || 0}
                variant="compact" 
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Back Button */}
      <div className="px-4 py-4 theme-border border-t theme-header-bg">
        <button
          onClick={onClose}
          className="w-full py-4 border-2 font-bold text-lg rounded-lg hover:opacity-80 transition-colors"
          style={{ 
            borderColor: 'var(--theme-primaryColor)',
            color: 'var(--theme-primaryColor)'
          }}
        >
          BACK
        </button>
      </div>
    </div>
  );
}

