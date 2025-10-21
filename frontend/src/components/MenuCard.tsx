'use client';

import { MenuItem } from '@/services/menuService';
import { formatPrice, getTagColor, getTagLabel } from '@/utils/helpers';
import { Plus } from 'lucide-react';

interface MenuCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
}

export default function MenuCard({ item, onAddToCart }: MenuCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {item.image && (
        <div className="relative h-48 bg-gray-200">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          {!item.isAvailable && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <span className="text-white font-semibold">Not Available</span>
            </div>
          )}
        </div>
      )}

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
          <span className="text-lg font-bold text-primary">
            {formatPrice(parseFloat(item.price.toString()))}
          </span>
        </div>

        {item.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {item.description}
          </p>
        )}

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className={`text-xs px-2 py-1 rounded-full border ${getTagColor(tag)}`}
              >
                {getTagLabel(tag)}
              </span>
            ))}
          </div>
        )}

        <button
          onClick={() => onAddToCart(item)}
          disabled={!item.isAvailable}
          className="w-full py-2 px-4 bg-primary text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Plus size={18} />
          Add to Cart
        </button>
      </div>
    </div>
  );
}

