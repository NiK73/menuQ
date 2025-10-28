'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { Palette, RotateCcw, Save, X, Sparkles } from 'lucide-react';

interface ThemeColors {
  // Background colors
  backgroundColor: string;
  cardBackgroundColor: string;
  headerBackgroundColor: string;

  // Text colors
  primaryTextColor: string;
  secondaryTextColor: string;
  headingTextColor: string;
  categoryTextColor: string;
  priceTextColor: string;

  // Accent colors
  primaryColor: string;
  secondaryColor: string;
  buttonColor: string;
  buttonTextColor: string;

  // Border and divider colors
  borderColor: string;
  dividerColor: string;
}

interface ThemeCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
}

const defaultTheme: ThemeColors = {
  backgroundColor: '#f9fafb',
  cardBackgroundColor: '#ffffff',
  headerBackgroundColor: '#ffffff',
  primaryTextColor: '#111827',
  secondaryTextColor: '#6b7280',
  headingTextColor: '#1f2937',
  categoryTextColor: '#374151',
  priceTextColor: '#059669',
  primaryColor: '#f97316',
  secondaryColor: '#ea580c',
  buttonColor: '#f97316',
  buttonTextColor: '#ffffff',
  borderColor: '#e5e7eb',
  dividerColor: '#d1d5db',
};

const presetThemes = {
  default: {
    name: 'Default Orange',
    colors: defaultTheme,
  },
  classicCafe: {
    name: 'Classic Café',
    colors: {
      backgroundColor: '#FFF9F3',
      cardBackgroundColor: '#FFFFFF',
      headerBackgroundColor: '#FCE3C5',
      primaryTextColor: '#4A3428',
      secondaryTextColor: '#7B5544',
      headingTextColor: '#3E2723',
      categoryTextColor: '#5D4037',
      priceTextColor: '#388E3C',
      primaryColor: '#D2691E',
      secondaryColor: '#A0522D',
      buttonColor: '#D2691E',
      buttonTextColor: '#FFFFFF',
      borderColor: '#F5D0A9',
      dividerColor: '#E6BE93',
    },
  },
  urbanBistro: {
    name: 'Urban Bistro',
    colors: {
      backgroundColor: '#F7F7F8',
      cardBackgroundColor: '#FFFFFF',
      headerBackgroundColor: '#E0E0E0',
      primaryTextColor: '#1A1A1A',
      secondaryTextColor: '#555555',
      headingTextColor: '#0D0D0D',
      categoryTextColor: '#333333',
      priceTextColor: '#00796B',
      primaryColor: '#FF7043',
      secondaryColor: '#E64A19',
      buttonColor: '#FF7043',
      buttonTextColor: '#FFFFFF',
      borderColor: '#DDDDDD',
      dividerColor: '#CCCCCC',
    },
  },
  organicGreen: {
    name: 'Organic Green',
    colors: {
      backgroundColor: '#F3FAF4',
      cardBackgroundColor: '#FFFFFF',
      headerBackgroundColor: '#E6F4EA',
      primaryTextColor: '#1B4332',
      secondaryTextColor: '#2D6A4F',
      headingTextColor: '#081C15',
      categoryTextColor: '#2D6A4F',
      priceTextColor: '#008000',
      primaryColor: '#52B788',
      secondaryColor: '#40916C',
      buttonColor: '#52B788',
      buttonTextColor: '#FFFFFF',
      borderColor: '#B7E4C7',
      dividerColor: '#95D5B2',
    },
  },
  luxuryLounge: {
    name: 'Luxury Lounge',
    colors: {
      backgroundColor: '#1B1B1B',
      cardBackgroundColor: '#2A2A2A',
      headerBackgroundColor: '#121212',
      primaryTextColor: '#F5F5F5',
      secondaryTextColor: '#CCCCCC',
      headingTextColor: '#FFFFFF',
      categoryTextColor: '#E0E0E0',
      priceTextColor: '#FFD700',
      primaryColor: '#C19A6B',
      secondaryColor: '#A67B5B',
      buttonColor: '#C19A6B',
      buttonTextColor: '#1B1B1B',
      borderColor: '#3D3D3D',
      dividerColor: '#4A4A4A',
    },
  },
};

export default function ThemeCustomizer({ isOpen, onClose }: ThemeCustomizerProps) {
  const { user } = useAuthStore();
  const [theme, setTheme] = useState<ThemeColors>(defaultTheme);
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState<'presets' | 'colors'>('presets');

  // Load current theme
  useEffect(() => {
    if (isOpen && user?.tenantId) {
      loadCurrentTheme();
    }
  }, [isOpen, user?.tenantId]);

  // Auto-apply preview when component opens
  useEffect(() => {
    if (isOpen) {
      applyThemePreview(theme);
    } else {
      // Reset theme when closing
      const root = document.documentElement;
      Object.keys(theme).forEach(key => {
        root.style.removeProperty(`--theme-${key}`);
      });
    }
  }, [isOpen, theme]);

  const loadCurrentTheme = async () => {
    try {
      const response = await api.get(`/tenants/${user?.tenantId}`);
      const tenantTheme = response.data.theme;

      if (tenantTheme && tenantTheme.colors) {
        setTheme({ ...defaultTheme, ...tenantTheme.colors });
      } else {
        setTheme(defaultTheme);
      }
      setHasChanges(false);
    } catch (error) {
      console.error('Error loading theme:', error);
      toast.error('Failed to load current theme');
    }
  };

  const handleColorChange = (key: keyof ThemeColors, value: string) => {
    const newTheme = { ...theme, [key]: value };
    setTheme(newTheme);
    setHasChanges(true);
    
    // Apply live preview
    applyThemePreview(newTheme);
  };

  const applyPreset = (presetKey: string) => {
    const preset = presetThemes[presetKey as keyof typeof presetThemes];
    if (preset) {
      setTheme(preset.colors);
      setHasChanges(true);
      
      // Apply live preview
      applyThemePreview(preset.colors);
      toast.success(`Applied ${preset.name} theme`);
    }
  };

  const applyThemePreview = (themeColors: ThemeColors) => {
    const root = document.documentElement;

    // Apply CSS custom properties for preview
    Object.entries(themeColors).forEach(([key, value]) => {
      root.style.setProperty(`--theme-${key}`, value);
    });
  };

  const resetToDefault = () => {
    setTheme(defaultTheme);
    setHasChanges(true);
    applyThemePreview(defaultTheme);
    toast.success('Reset to default theme');
  };

  const saveTheme = async () => {
    if (!user?.tenantId) return;

    try {
      setLoading(true);

      await api.put(`/tenants/${user.tenantId}/theme`, {
        theme: {
          colors: theme,
          updatedAt: new Date().toISOString(),
        },
      });

      setHasChanges(false);
      toast.success('Theme saved successfully!');
      onClose();

      // Refresh the page to apply theme globally
      setTimeout(() => {
        window.location.reload();
      }, 500);

    } catch (error: any) {
      console.error('Error saving theme:', error);
      toast.error(error.response?.data?.error || 'Failed to save theme');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-amber-50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Palette className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Theme Customizer</h2>
              <p className="text-xs sm:text-sm text-gray-600">Customize your restaurant's appearance</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto">
          {/* Preview Panel - Always on Top */}
          <div className="bg-gray-50 border-b border-gray-200 p-4 sm:p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Live Preview</h3>
              <p className="text-sm text-gray-600">See how your theme looks in real-time</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-64">
              <ThemePreview theme={theme} />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
            <button
              onClick={() => setActiveTab('presets')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'presets'
                  ? 'text-orange-600 border-b-2 border-orange-600 bg-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                Preset Themes
              </div>
            </button>
            <button
              onClick={() => setActiveTab('colors')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'colors'
                  ? 'text-orange-600 border-b-2 border-orange-600 bg-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Palette className="w-4 h-4" />
                Custom Colors
              </div>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6">
            {activeTab === 'presets' ? (
              <div>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Choose a Theme</h3>
                  <p className="text-sm text-gray-600">Select from our professionally designed themes</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries(presetThemes).map(([key, preset]) => (
                    <button
                      key={key}
                      onClick={() => applyPreset(key)}
                      className="group p-4 text-left border-2 border-gray-200 rounded-xl hover:border-orange-300 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                          {preset.name}
                        </h4>
                        <div className="flex gap-1">
                          <div
                            className="w-3 h-3 rounded-full border border-gray-300 shadow-sm"
                            style={{ backgroundColor: preset.colors.primaryColor }}
                          />
                          <div
                            className="w-3 h-3 rounded-full border border-gray-300 shadow-sm"
                            style={{ backgroundColor: preset.colors.backgroundColor }}
                          />
                          <div
                            className="w-3 h-3 rounded-full border border-gray-300 shadow-sm"
                            style={{ backgroundColor: preset.colors.primaryTextColor }}
                          />
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">
                        Click to apply this theme
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Custom Colors</h3>
                  <p className="text-sm text-gray-600">Fine-tune your theme with custom colors</p>
                </div>

                {/* Background Colors */}
                <ColorSection
                  title="Background Colors"
                  description="Set the main background colors"
                  colors={[
                    { key: 'backgroundColor', label: 'Page Background', value: theme.backgroundColor },
                    { key: 'cardBackgroundColor', label: 'Card Background', value: theme.cardBackgroundColor },
                    { key: 'headerBackgroundColor', label: 'Header Background', value: theme.headerBackgroundColor },
                  ]}
                  onChange={handleColorChange}
                />

                {/* Text Colors */}
                <ColorSection
                  title="Text Colors"
                  description="Customize text appearance"
                  colors={[
                    { key: 'primaryTextColor', label: 'Primary Text', value: theme.primaryTextColor },
                    { key: 'secondaryTextColor', label: 'Secondary Text', value: theme.secondaryTextColor },
                    { key: 'headingTextColor', label: 'Heading Text', value: theme.headingTextColor },
                    { key: 'priceTextColor', label: 'Price Text', value: theme.priceTextColor },
                  ]}
                  onChange={handleColorChange}
                />

                {/* Accent Colors */}
                <ColorSection
                  title="Accent Colors"
                  description="Brand and interactive elements"
                  colors={[
                    { key: 'primaryColor', label: 'Primary Color', value: theme.primaryColor },
                    { key: 'buttonColor', label: 'Button Color', value: theme.buttonColor },
                    { key: 'buttonTextColor', label: 'Button Text', value: theme.buttonTextColor },
                  ]}
                  onChange={handleColorChange}
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 sm:p-6 border-t border-gray-200 bg-gray-50 gap-3 flex-shrink-0">
          <button
            onClick={resetToDefault}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Default
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={saveTheme}
              disabled={!hasChanges || loading}
              className="flex items-center gap-2 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {loading ? 'Saving...' : 'Save Theme'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Color Section Component
interface ColorSectionProps {
  title: string;
  description: string;
  colors: Array<{
    key: string;
    label: string;
    value: string;
  }>;
  onChange: (key: keyof ThemeColors, value: string) => void;
}

function ColorSection({ title, description, colors, onChange }: ColorSectionProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="mb-4">
        <h4 className="font-semibold text-gray-900">{title}</h4>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      <div className="space-y-3">
        {colors.map((color) => (
          <ColorInput
            key={color.key}
            label={color.label}
            value={color.value}
            onChange={(value) => onChange(color.key as keyof ThemeColors, value)}
          />
        ))}
      </div>
    </div>
  );
}

// Color Input Component
interface ColorInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorInput({ label, value, onChange }: ColorInputProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="#000000"
          />
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}

// Theme Preview Component
interface ThemePreviewProps {
  theme: ThemeColors;
}

function ThemePreview({ theme }: ThemePreviewProps) {
  return (
    <div style={{ backgroundColor: theme.backgroundColor }} className="p-4 h-full overflow-y-auto">
      {/* Header Preview */}
      <div
        style={{
          backgroundColor: theme.headerBackgroundColor,
          borderColor: theme.borderColor
        }}
        className="p-3 rounded-lg mb-3 border shadow-sm"
      >
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gray-300 rounded-full flex-shrink-0"></div>
          <div className="min-w-0">
            <h1 style={{ color: theme.headingTextColor }} className="text-sm font-bold truncate">
              Restaurant Name
            </h1>
            <p style={{ color: theme.secondaryTextColor }} className="text-xs truncate">
              Welcome to our restaurant
            </p>
          </div>
        </div>
      </div>

      {/* Category Preview */}
      <div
        style={{
          backgroundColor: theme.cardBackgroundColor,
          borderColor: theme.borderColor
        }}
        className="border rounded-lg p-3 mb-3 shadow-sm"
      >
        <h2 style={{ color: theme.categoryTextColor }} className="text-sm font-semibold mb-2">
          Beverages
        </h2>
        <div style={{ borderColor: theme.dividerColor }} className="border-t pt-2 space-y-2">
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <h3 style={{ color: theme.primaryTextColor }} className="font-medium text-xs truncate">
                Cappuccino
              </h3>
              <p style={{ color: theme.secondaryTextColor }} className="text-xs truncate">
                Rich espresso with steamed milk
              </p>
            </div>
            <span style={{ color: theme.priceTextColor }} className="font-semibold text-xs ml-2 flex-shrink-0">
              $4.50
            </span>
          </div>
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <h3 style={{ color: theme.primaryTextColor }} className="font-medium text-xs truncate">
                Latte
              </h3>
              <p style={{ color: theme.secondaryTextColor }} className="text-xs truncate">
                Smooth coffee with steamed milk
              </p>
            </div>
            <span style={{ color: theme.priceTextColor }} className="font-semibold text-xs ml-2 flex-shrink-0">
              $4.00
            </span>
          </div>
        </div>
      </div>

      {/* Button Preview */}
      <div className="flex gap-2 mb-3">
        <button
          style={{
            backgroundColor: theme.buttonColor,
            color: theme.buttonTextColor,
            borderColor: theme.borderColor
          }}
          className="px-3 py-1.5 rounded-lg font-medium text-xs border flex-1"
        >
          Add to Cart
        </button>
        <button
          style={{
            backgroundColor: theme.cardBackgroundColor,
            color: theme.primaryTextColor,
            borderColor: theme.borderColor
          }}
          className="px-3 py-1.5 rounded-lg font-medium text-xs border flex-1"
        >
          View Menu
        </button>
      </div>

      {/* Order Summary Preview */}
      <div
        style={{
          backgroundColor: theme.cardBackgroundColor,
          borderColor: theme.borderColor
        }}
        className="p-2.5 rounded border"
      >
        <p style={{ color: theme.primaryTextColor }} className="text-xs font-medium">
          Order Summary
        </p>
        <p style={{ color: theme.secondaryTextColor }} className="text-xs">
          2 items • Total: <span style={{ color: theme.priceTextColor }} className="font-semibold">$8.50</span>
        </p>
      </div>
    </div>
  );
}