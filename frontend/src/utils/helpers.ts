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
  root.style.setProperty('--color-primary', theme.primaryColor || '#1e40af');
  root.style.setProperty('--color-secondary', theme.secondaryColor || '#3b82f6');
  root.style.setProperty('--color-background', theme.backgroundColor || '#ffffff');
  root.style.setProperty('--color-text', theme.textColor || '#1f2937');
}

