'use client';

import { useState } from 'react';

// Default fallback image for items without images
const DEFAULT_FOOD_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string; // Made optional
  isVeg: boolean;
  isCustomizable?: boolean;
  isNew?: boolean;
  tags?: string[];
}

interface MenuItemCardProps {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
  onUpdateQuantity?: (itemId: string, quantity: number) => void;
  currentQuantity?: number;
  variant?: 'default' | 'compact'; // default = menu page, compact = search results
}

export default function MenuItemCard({ 
  item, 
  onAdd, 
  onUpdateQuantity,
  currentQuantity = 0,
  variant = 'default' 
}: MenuItemCardProps) {
  const [showFullDescription, setShowFullDescription] = useState(false);

  const isCompact = variant === 'compact';
  const imageSize = isCompact ? 'w-20 h-20' : 'w-28 h-28';
  const imageRounding = isCompact ? 'rounded-lg' : 'rounded-xl';
  const vegIconSize = isCompact ? 'w-3 h-3' : 'w-4 h-4';
  const vegDotSize = isCompact ? 'w-1.5 h-1.5' : 'w-2 h-2';
  const vegIconPadding = isCompact ? 'p-0.5' : 'p-1';
  const vegIconPosition = isCompact ? 'top-1 left-1' : 'top-2 left-2';
  const truncateLength = isCompact ? 80 : 60;
  const moreText = isCompact ? 'More' : 'Read More';
  const descriptionColor = isCompact ? 'text-gray-500' : 'text-gray-600';
  const moreTextColor = isCompact ? 'text-gray-600' : 'text-orange-500';

  const truncatedDescription =
    item.description.length > truncateLength
      ? item.description.substring(0, truncateLength) + '...'
      : item.description;

  return (
    <div className={`theme-card-bg theme-divider border-b py-4 ${isCompact ? 'last:border-b-0' : ''}`}>
      <div className={`flex ${isCompact ? 'gap-3' : 'gap-4'}`}>
        {/* Item Image - Only show if image exists */}
        {item.image && (
          <div className="relative flex-shrink-0">
            <div className={`${imageSize} ${imageRounding} overflow-hidden bg-gradient-to-br from-orange-400 to-orange-600`}>
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // If image fails to load, use fallback
                  const target = e.target as HTMLImageElement;
                  target.src = DEFAULT_FOOD_IMAGE;
                }}
              />
            </div>
            
            {/* Veg/Non-Veg Icon */}
            <div className={`absolute ${vegIconPosition} bg-white rounded-sm ${vegIconPadding}`}>
              {item.isVeg ? (
                <div className={`${vegIconSize} border-2 border-green-600 flex items-center justify-center`}>
                  <div className={`${vegDotSize} rounded-full bg-green-600`} />
                </div>
              ) : (
                <div className={`${vegIconSize} border-2 border-red-600 flex items-center justify-center`}>
                  <div className={`${vegDotSize} rounded-full bg-red-600`} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Item Details */}
        <div className="flex-1 min-w-0">
          {/* Veg/Non-Veg Icon when no image */}
          {!item.image && (
            <div className="inline-block mb-2">
              {item.isVeg ? (
                <div className="w-4 h-4 border-2 border-green-600 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-green-600" />
                </div>
              ) : (
                <div className="w-4 h-4 border-2 border-red-600 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-red-600" />
                </div>
              )}
            </div>
          )}
          {/* Title */}
          <h3 className={`font-semibold theme-text-primary leading-tight ${isCompact ? 'text-base mb-1' : 'text-base mb-2'}`}>
            {item.name}
          </h3>

          {/* Price */}
          <p className={`theme-text-price font-medium ${isCompact ? 'mb-2' : 'mb-2'}`}>₹{item.price}</p>

          {/* Description */}
          <div className="mb-2">
            <p className="theme-text-secondary text-sm leading-relaxed">
              {showFullDescription ? item.description : truncatedDescription}
              {item.description.length > truncateLength && (
                <button
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="text-orange-500 font-medium ml-1 inline-block hover:text-orange-600"
                  style={{ color: 'var(--theme-primaryColor)' }}
                >
                  {showFullDescription ? 'Less' : moreText}
                </button>
              )}
            </p>
          </div>

          {/* Badges */}
          {!isCompact && item.isNew && (
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                New
              </span>
            </div>
          )}

          {/* Add Button and Customizable */}
          <div className="flex justify-between items-center">
            {item.isCustomizable && (
              <span className="theme-text-secondary text-xs">customizable</span>
            )}
            
            {currentQuantity === 0 ? (
              // ADD Button
              <button
                onClick={() => onAdd(item)}
                className="ml-auto px-6 py-1.5 font-semibold text-sm rounded-md transition-colors hover:opacity-80"
                style={{ 
                  color: 'var(--theme-primaryColor)',
                  backgroundColor: 'transparent'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--theme-primaryColor)';
                  e.currentTarget.style.color = 'var(--theme-buttonTextColor)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--theme-primaryColor)';
                }}
              >
                ADD
              </button>
            ) : (
              // Quantity Controls
              <div className="ml-auto flex items-center gap-3 bg-orange-50 rounded-md px-2 py-1">
                <button
                  onClick={() => onUpdateQuantity?.(item.id, currentQuantity - 1)}
                  className="w-6 h-6 flex items-center justify-center text-orange-500 font-bold hover:bg-orange-100 rounded transition-colors"
                >
                  −
                </button>
                <span className="text-orange-500 font-semibold text-sm min-w-[20px] text-center">
                  {currentQuantity}
                </span>
                <button
                  onClick={() => onUpdateQuantity?.(item.id, currentQuantity + 1)}
                  className="w-6 h-6 flex items-center justify-center text-orange-500 font-bold hover:bg-orange-100 rounded transition-colors"
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
