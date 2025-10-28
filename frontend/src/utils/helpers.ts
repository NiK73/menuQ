/**
 * Format price to currency string
 */
export function formatPrice(price: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

/**
 * Get tag color based on tag type
 */
export function getTagColor(tag: string): string {
  const tagMap: Record<string, string> = {
    VEG: 'bg-green-100 text-green-800 border-green-500',
    'NON-VEG': 'bg-red-100 text-red-800 border-red-500',
    SPICY: 'bg-orange-100 text-orange-800 border-orange-500',
    CHEF_SPECIAL: 'bg-yellow-100 text-yellow-800 border-yellow-500',
    BESTSELLER: 'bg-purple-100 text-purple-800 border-purple-500',
  };

  return tagMap[tag] || 'bg-gray-100 text-gray-800 border-gray-500';
}

/**
 * Get tag label
 */
export function getTagLabel(tag: string): string {
  const labelMap: Record<string, string> = {
    VEG: '🟢 Veg',
    'NON-VEG': '🔴 Non-Veg',
    SPICY: '🌶️ Spicy',
    CHEF_SPECIAL: '👨‍🍳 Chef\'s Special',
    BESTSELLER: '⭐ Bestseller',
  };

  return labelMap[tag] || tag;
}

/**
 * Format date to readable string
 */
export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

/**
 * Get order status color
 */
export function getOrderStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PREPARING: 'bg-blue-100 text-blue-800',
    READY: 'bg-green-100 text-green-800',
    COMPLETED: 'bg-gray-100 text-gray-800',
    CANCELLED: 'bg-red-100 text-red-800',
  };

  return colorMap[status] || 'bg-gray-100 text-gray-800';
}

/**
 * Apply theme to document
 */
export function applyTheme(theme: any) {
  if (typeof window === 'undefined') return;

  const root = document.documentElement;
  
  // Handle both old and new theme structure
  if (theme.colors) {
    // New comprehensive theme structure
    const colors = theme.colors;
    
    // Background colors
    root.style.setProperty('--theme-backgroundColor', colors.backgroundColor || '#f9fafb');
    root.style.setProperty('--theme-cardBackgroundColor', colors.cardBackgroundColor || '#ffffff');
    root.style.setProperty('--theme-headerBackgroundColor', colors.headerBackgroundColor || '#ffffff');
    
    // Text colors
    root.style.setProperty('--theme-primaryTextColor', colors.primaryTextColor || '#111827');
    root.style.setProperty('--theme-secondaryTextColor', colors.secondaryTextColor || '#6b7280');
    root.style.setProperty('--theme-headingTextColor', colors.headingTextColor || '#1f2937');
    root.style.setProperty('--theme-categoryTextColor', colors.categoryTextColor || '#374151');
    root.style.setProperty('--theme-priceTextColor', colors.priceTextColor || '#059669');
    
    // Accent colors
    root.style.setProperty('--theme-primaryColor', colors.primaryColor || '#f97316');
    root.style.setProperty('--theme-secondaryColor', colors.secondaryColor || '#ea580c');
    root.style.setProperty('--theme-buttonColor', colors.buttonColor || '#f97316');
    root.style.setProperty('--theme-buttonTextColor', colors.buttonTextColor || '#ffffff');
    
    // Border colors
    root.style.setProperty('--theme-borderColor', colors.borderColor || '#e5e7eb');
    root.style.setProperty('--theme-dividerColor', colors.dividerColor || '#d1d5db');
    
    // Legacy support
    root.style.setProperty('--color-primary', colors.primaryColor || '#f97316');
    root.style.setProperty('--color-secondary', colors.secondaryColor || '#ea580c');
    root.style.setProperty('--color-background', colors.backgroundColor || '#f9fafb');
    root.style.setProperty('--color-text', colors.primaryTextColor || '#111827');
  } else {
    // Legacy theme structure
    root.style.setProperty('--color-primary', theme.primaryColor || '#f97316');
    root.style.setProperty('--color-secondary', theme.secondaryColor || '#ea580c');
    root.style.setProperty('--color-background', theme.backgroundColor || '#f9fafb');
    root.style.setProperty('--color-text', theme.textColor || '#111827');
    
    // Set default values for new theme variables
    root.style.setProperty('--theme-backgroundColor', theme.backgroundColor || '#f9fafb');
    root.style.setProperty('--theme-cardBackgroundColor', '#ffffff');
    root.style.setProperty('--theme-headerBackgroundColor', '#ffffff');
    root.style.setProperty('--theme-primaryTextColor', theme.textColor || '#111827');
    root.style.setProperty('--theme-secondaryTextColor', '#6b7280');
    root.style.setProperty('--theme-headingTextColor', '#1f2937');
    root.style.setProperty('--theme-categoryTextColor', '#374151');
    root.style.setProperty('--theme-priceTextColor', '#059669');
    root.style.setProperty('--theme-primaryColor', theme.primaryColor || '#f97316');
    root.style.setProperty('--theme-secondaryColor', theme.secondaryColor || '#ea580c');
    root.style.setProperty('--theme-buttonColor', theme.primaryColor || '#f97316');
    root.style.setProperty('--theme-buttonTextColor', '#ffffff');
    root.style.setProperty('--theme-borderColor', '#e5e7eb');
    root.style.setProperty('--theme-dividerColor', '#d1d5db');
  }
}

/**
 * Get current theme colors from CSS variables
 */
export function getCurrentTheme() {
  if (typeof window === 'undefined') return null;

  const root = document.documentElement;
  const computedStyle = getComputedStyle(root);
  
  return {
    backgroundColor: computedStyle.getPropertyValue('--theme-backgroundColor').trim(),
    cardBackgroundColor: computedStyle.getPropertyValue('--theme-cardBackgroundColor').trim(),
    headerBackgroundColor: computedStyle.getPropertyValue('--theme-headerBackgroundColor').trim(),
    primaryTextColor: computedStyle.getPropertyValue('--theme-primaryTextColor').trim(),
    secondaryTextColor: computedStyle.getPropertyValue('--theme-secondaryTextColor').trim(),
    headingTextColor: computedStyle.getPropertyValue('--theme-headingTextColor').trim(),
    categoryTextColor: computedStyle.getPropertyValue('--theme-categoryTextColor').trim(),
    priceTextColor: computedStyle.getPropertyValue('--theme-priceTextColor').trim(),
    primaryColor: computedStyle.getPropertyValue('--theme-primaryColor').trim(),
    secondaryColor: computedStyle.getPropertyValue('--theme-secondaryColor').trim(),
    buttonColor: computedStyle.getPropertyValue('--theme-buttonColor').trim(),
    buttonTextColor: computedStyle.getPropertyValue('--theme-buttonTextColor').trim(),
    borderColor: computedStyle.getPropertyValue('--theme-borderColor').trim(),
    dividerColor: computedStyle.getPropertyValue('--theme-dividerColor').trim(),
  };
}

