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
    <div className="theme-card-bg mb-4">
      {/* Category Title */}
      <div className="text-center py-4 theme-divider border-b">
        <h2 className="text-xl font-bold theme-text-category inline-block relative">
          {categoryName}
          <div className="absolute -bottom-2 left-0 right-0 h-0.5 theme-primary" />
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

