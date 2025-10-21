'use client';

import { MenuItem } from './MenuItemCard';
import MenuItemCard from './MenuItemCard';

interface CategorySectionProps {
  categoryName: string;
  items: MenuItem[];
  onAddItem: (item: MenuItem) => void;
  onUpdateQuantity?: (itemId: string, quantity: number) => void;
  getItemQuantity?: (itemId: string) => number;
}

export default function CategorySection({
  categoryName,
  items,
  onAddItem,
  onUpdateQuantity,
  getItemQuantity,
}: CategorySectionProps) {
  if (items.length === 0) return null;

  return (
    <div className="bg-white mb-4">
      {/* Category Title */}
      <div className="text-center py-4 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 inline-block relative">
          {categoryName}
          <div className="absolute -bottom-2 left-0 right-0 h-0.5 bg-orange-500" />
        </h2>
      </div>

      {/* Menu Items */}
      <div className="px-4">
        {items.map((item) => (
          <MenuItemCard 
            key={item.id} 
            item={item} 
            onAdd={onAddItem}
            onUpdateQuantity={onUpdateQuantity}
            currentQuantity={getItemQuantity?.(item.id) || 0}
          />
        ))}
      </div>
    </div>
  );
}

