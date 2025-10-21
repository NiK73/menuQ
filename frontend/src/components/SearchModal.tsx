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
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Header with Search */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <button
          onClick={onClose}
          className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
        >
          <ArrowLeft className="w-6 h-6 text-gray-900" />
        </button>

        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search items"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 placeholder-gray-400"
          />
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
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
              <TrendingUp className="w-5 h-5 text-gray-900" />
              <h2 className="text-lg font-bold text-gray-900">Popular searches</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {popularSearches.map((search) => (
                <button
                  key={search}
                  onClick={() => handlePopularSearchClick(search)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                >
                  {search}
                </button>
              ))}
            </div>
          </div>
        ) : searchResults.length === 0 ? (
          // No Results
          <div className="px-4 py-12 text-center">
            <p className="text-gray-500 text-lg">No items found for "{searchQuery}"</p>
            <p className="text-gray-400 text-sm mt-2">Try searching for something else</p>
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
      <div className="px-4 py-4 border-t border-gray-200 bg-white">
        <button
          onClick={onClose}
          className="w-full py-4 border-2 border-orange-500 text-orange-500 font-bold text-lg rounded-lg hover:bg-orange-50 transition-colors"
        >
          BACK
        </button>
      </div>
    </div>
  );
}

