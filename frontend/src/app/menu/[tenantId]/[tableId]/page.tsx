'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useTenant } from '@/hooks/useTenant';
import { useCartStore } from '@/store/useCartStore';
import { applyTheme } from '@/utils/helpers';
import MenuHeader from '@/components/MenuHeader';
import CategoryFilterPills, { CategoryFilter } from '@/components/CategoryFilterPills';
import CategorySection from '@/components/CategorySection';
import { MenuItem } from '@/components/MenuItemCard';
import CartDrawer from '@/components/CartDrawer';
import SearchModal from '@/components/SearchModal';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import FloatingCartButton from '@/components/FloatingCartButton';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

interface Category {
  id: string;
  name: string;
  description?: string;
  items?: BackendMenuItem[];
}

interface BackendMenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  isVegetarian?: boolean;
  isAvailable?: boolean;
  tags?: any;
}

export default function MenuPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tenantId = params.tenantId as string;
  const tableId = params.tableId as string;

  const { tenant, loading: tenantLoading } = useTenant(tenantId);
  const { addItem, updateQuantity, getItemQuantity, getTotalItems } = useCartStore();

  const [categories, setCategories] = useState<Category[]>([]);
  const [allMenuItems, setAllMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showVegOnly, setShowVegOnly] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('');

  // Fetch menu data from API
  useEffect(() => {
    const fetchMenu = async () => {
      if (!tenantId) return;

      try {
        setLoading(true);
        const response = await api.get(`/tenants/${tenantId}/menu/categories?includeItems=true`, {
          headers: {
            'x-tenant-id': tenantId, // Override with URL tenant
          }
        });
        const categoriesData: Category[] = response.data || [];
        setCategories(categoriesData);

        // Flatten all menu items for search
        const items: MenuItem[] = categoriesData.flatMap((cat) =>
          (cat.items || []).map((item) => transformMenuItem(item))
        );
        setAllMenuItems(items);

        // Set first category as active if not set from URL
        if (categoriesData.length > 0 && !activeCategory) {
          setActiveCategory(categoriesData[0].id);
        }
      } catch (error) {
        console.error('Error fetching menu:', error);
        toast.error('Failed to load menu');
      } finally {
        setLoading(false);
      }
    };

    if (tenantId && !tenantLoading) {
      fetchMenu();
    }
  }, [tenantId, tenantLoading]);

  // Get category from URL if present
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setActiveCategory(categoryParam);
    }
  }, [searchParams]);

  // Apply tenant theme
  useEffect(() => {
    if (tenant?.theme) {
      applyTheme(tenant.theme);
    }
  }, [tenant]);

  // Transform backend menu item to frontend format
  const transformMenuItem = (item: BackendMenuItem): MenuItem => ({
    id: item.id,
    name: item.name,
    description: item.description || '',
    price: Number(item.price),
    image: item.image,
    isVeg: item.isVegetarian || false,
    isCustomizable: false, // Not in backend yet
    isNew: false, // Not in backend yet
  });

  const handleAddToCart = (item: MenuItem) => {
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      image: item.image,
      tags: item.isVeg ? ['VEG'] : ['NON-VEG'],
    });
    toast.success(`${item.name} added to cart`);
  };

  const handleOrderSuccess = () => {
    // Redirect to restaurant landing page
    router.push(`/restaurant/${tenantId}/${tableId}`);
  };

  const handleSearch = () => {
    setIsSearchOpen(true);
  };

  const handleBack = () => {
    router.push(`/restaurant/${tenantId}/${tableId}`);
  };

  // Get active category data
  const activeCategoryData = categories.find((cat) => cat.id === activeCategory);
  const currentCategoryItems = activeCategoryData?.items?.map(transformMenuItem) || [];

  // Filter items based on veg toggle
  const filteredItems = showVegOnly
    ? currentCategoryItems.filter((item) => item.isVeg)
    : currentCategoryItems;

  // Filter all menu items for search (veg toggle applies here too)
  const filteredSearchItems = showVegOnly
    ? allMenuItems.filter((item) => item.isVeg)
    : allMenuItems;

  // Transform categories for filter pills
  const categoryFilters: CategoryFilter[] = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
  }));

  if (tenantLoading || loading) {
    return <LoadingSpinner />;
  }

  if (!tenant) {
    return (
      <EmptyState
        type="restaurant"
        title="Restaurant Not Found"
        description="The restaurant you're looking for doesn't exist or is inactive."
      />
    );
  }

  if (categories.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <MenuHeader
          onBack={handleBack}
          onSearch={() => { }}
          showVegOnly={showVegOnly}
          onVegToggle={setShowVegOnly}
        />
        <EmptyState
          type="restaurant"
          title="No Menu Available"
          description="This restaurant hasn't added any menu items yet."
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen theme-bg pb-20">
      {/* Header */}
      <MenuHeader
        onBack={handleBack}
        onSearch={handleSearch}
        showVegOnly={showVegOnly}
        onVegToggle={setShowVegOnly}
      />

      {/* Category Filter Pills */}
      <CategoryFilterPills
        categories={categoryFilters}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      {/* Menu Items by Category */}
      {filteredItems.length === 0 ? (
        <EmptyState
          type="search"
          title="No Items Found"
          description={
            showVegOnly
              ? "No vegetarian items available in this category."
              : "This category doesn't have any items yet."
          }
        />
      ) : (
        <CategorySection
          categoryName={activeCategoryData?.name || 'Menu'}
          items={filteredItems}
          onAddItem={handleAddToCart}
          onUpdateQuantity={updateQuantity}
          getItemQuantity={getItemQuantity}
        />
      )}

      {/* Floating Cart Button */}
      <FloatingCartButton
        itemCount={getTotalItems()}
        onClick={() => setIsCartOpen(true)}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        tenantId={tenantId}
        tableId={tableId}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        menuItems={filteredSearchItems}
        onAddItem={handleAddToCart}
        onUpdateQuantity={updateQuantity}
        getItemQuantity={getItemQuantity}
      />
    </div>
  );
}
