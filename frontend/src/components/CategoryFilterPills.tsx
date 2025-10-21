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
    <div className="bg-white border-b border-gray-200 py-3 sticky top-14 z-20">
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
                ? 'bg-orange-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>
    </div>
  );
}

