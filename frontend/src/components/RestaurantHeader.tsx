'use client';

import { ChevronDown } from 'lucide-react';

interface RestaurantHeaderProps {
  restaurantName: string;
  restaurantSubtitle?: string;
  logo?: string;
  deliveryAddress?: string;
  onAddressClick?: () => void;
  deliveryButtonText?: string;
  onDeliveryClick?: () => void;
}

export default function RestaurantHeader({
  restaurantName,
  restaurantSubtitle,
  logo,
  deliveryAddress = 'Delivery to - Connaught Place, New Delhi, Delhi 110...',
  onAddressClick,
  deliveryButtonText = 'Delivery',
  onDeliveryClick,
}: RestaurantHeaderProps) {
  return (
    <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
      {/* Delivery Address Section */}
      <div className="px-4 py-3">
        <button
          onClick={onAddressClick}
          className="flex items-center gap-2 text-left w-full hover:bg-gray-50 -mx-2 px-2 py-1 rounded-lg transition-colors"
        >
          <svg
            className="w-5 h-5 text-gray-700 flex-shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
              clipRule="evenodd"
            />
          </svg>
          <div className="flex-1 min-w-0">
            <span className="text-sm font-medium text-gray-900 line-clamp-1">
              {deliveryAddress}
            </span>
          </div>
          <ChevronDown className="w-5 h-5 text-gray-600 flex-shrink-0" />
        </button>
      </div>

      {/* Restaurant Info & Delivery Button */}
      <div className="px-4 py-3 flex items-center justify-between border-t">
        <div className="flex items-center gap-3">
          {logo && (
            <img
              src={logo}
              alt={restaurantName}
              className="h-12 w-12 object-contain"
            />
          )}
          <div>
            <h1 className="text-lg font-bold text-gray-900">{restaurantName}</h1>
            {restaurantSubtitle && (
              <p className="text-sm text-gray-600">{restaurantSubtitle}</p>
            )}
          </div>
        </div>

        <button
          onClick={onDeliveryClick}
          className="px-6 py-2 border-2 border-gray-900 rounded-lg font-medium text-gray-900 hover:bg-gray-50 transition-colors whitespace-nowrap"
        >
          {deliveryButtonText}
        </button>
      </div>
    </div>
  );
}

