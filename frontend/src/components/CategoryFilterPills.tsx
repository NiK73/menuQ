'use client';

import { useRef } from 'react';

export interface CategoryFilter {
  id: string;
  name: string;
}

interface CategoryFilterPillsProps {
  categories: CategoryFilter[];
  activeCategory: string | null;
  onCategoryChange: (categoryId: string) => void;
}

export default function CategoryFilterPills({
  categories,
  activeCategory,
  onCategoryChange,
}: CategoryFilterPillsProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="theme-header-bg theme-border border-b py-3 sticky top-14 z-20">
      <div
        ref={scrollContainerRef}
        className="flex gap-2 px-4 overflow-x-auto scrollbar-hide"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`px-5 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-colors ${
              activeCategory === category.id
                ? 'theme-button'
                : 'theme-text-secondary hover:opacity-80'
            }`}
            style={activeCategory !== category.id ? {
              backgroundColor: 'var(--theme-borderColor)',
            } : undefined}
          >
            {category.name}
          </button>
        ))}
      </div>
    </div>
  );
}

