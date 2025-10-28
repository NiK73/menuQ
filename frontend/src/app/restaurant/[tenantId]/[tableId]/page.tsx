'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTenant } from '@/hooks/useTenant';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { applyTheme } from '@/utils/helpers';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

// Default fallback image for items/categories without images
const DEFAULT_FOOD_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80';

// Default fallback banners if none are configured
const DEFAULT_BANNERS: Banner[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80',
    title: 'Welcome to our restaurant!',
    position: 0,
    isActive: true
  },
];

interface Category {
  id: string;
  name: string;
  description?: string;
  image?: string;
  position: number;
}

interface Banner {
  id: string;
  title?: string;
  image: string;
  link?: string;
  position: number;
  isActive: boolean;
}

export default function RestaurantLandingPage() {
  const params = useParams();
  const router = useRouter();
  const tenantId = params.tenantId as string;
  const tableId = params.tableId as string;

  const { tenant, loading: tenantLoading } = useTenant(tenantId);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentBanner, setCurrentBanner] = useState(0);

  // Fetch categories and banners from API
  useEffect(() => {
    const fetchData = async () => {
      if (!tenantId) return;

      try {
        setLoading(true);

        // Fetch categories
        const categoriesResponse = await api.get(`/tenants/${tenantId}/menu/categories`, {
          headers: {
            'x-tenant-id': tenantId, // Override with URL tenant
          }
        });
        setCategories(categoriesResponse.data || []);

        // Fetch banners
        try {
          const bannersResponse = await api.get(`/tenants/${tenantId}/menu/banners`, {
            headers: {
              'x-tenant-id': tenantId, // Override with URL tenant
            }
          });
          const activeBanners = bannersResponse.data || [];
          setBanners(activeBanners.length > 0 ? activeBanners : DEFAULT_BANNERS);
        } catch (bannerError) {
          // If banners fail to load, use default banners
          console.warn('Failed to load banners, using defaults:', bannerError);
          setBanners(DEFAULT_BANNERS);
        }

      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load restaurant data');
        setBanners(DEFAULT_BANNERS); // Fallback to default banners
      } finally {
        setLoading(false);
      }
    };

    if (tenantId && !tenantLoading) {
      fetchData();
    }
  }, [tenantId, tenantLoading]);

  // Apply tenant theme
  useEffect(() => {
    if (tenant?.theme) {
      applyTheme(tenant.theme);
    }
  }, [tenant]);

  // Auto-rotate banners
  useEffect(() => {
    if (banners.length > 0) {
      const timer = setInterval(() => {
        setCurrentBanner((prev) => (prev + 1) % banners.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [banners.length]);

  const handleCategoryClick = (categoryId: string) => {
    router.push(`/menu/${tenantId}/${tableId}?category=${categoryId}`);
  };

  // Get image with fallback
  const getCategoryImage = (category: Category) => {
    return category.image || DEFAULT_FOOD_IMAGE;
  };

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

  return (
    <div className="min-h-screen theme-bg">
      {/* Header - Delivery Address */}
      <div className="theme-header-bg theme-border border-b sticky top-0 z-10">
        <div className="px-4 py-3">
          <button className="flex items-center gap-2 text-left w-full">
            <svg className="w-5 h-5 text-gray-700" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            <div className="flex-1">
              <span className="text-sm font-medium theme-text-primary line-clamp-1">
                {tenant.address ? `Delivery to - ${tenant.address}` : 'Delivery to - Address not set'}
              </span>
            </div>
            <ChevronDown className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Restaurant Name & Delivery Button */}
        <div className="px-4 py-3 flex items-center justify-between theme-divider border-t">
          <div>
            <div className="flex items-center mb-1">
              {tenant.logo && (
                <img
                  src={tenant.logo}
                  alt={tenant.name}
                  className="h-12 w-12 object-contain mr-4"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
              <h1 className="text-2xl font-bold theme-text-heading">{tenant.name}</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Banner Carousel */}
      <div className="relative theme-card-bg">
        <div className="relative h-64 overflow-hidden">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-500 ${index === currentBanner ? 'opacity-100' : 'opacity-0'
                }`}
            >
              <img
                src={banner.image}
                alt={banner.title}
                className="w-full h-full object-cover"
              />
            </div>
          ))}

          {/* Navigation Arrows */}
          <button
            onClick={() => setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length)}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-lg hover:bg-white"
          >
            <ChevronLeft className="w-5 h-5 text-gray-900" />
          </button>
          <button
            onClick={() => setCurrentBanner((prev) => (prev + 1) % banners.length)}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-lg hover:bg-white"
          >
            <ChevronRight className="w-5 h-5 text-gray-900" />
          </button>
        </div>

        {/* Dots Indicator */}
        <div className="flex justify-center gap-2 py-3">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentBanner(index)}
              className={`h-2 rounded-full transition-all ${index === currentBanner
                ? 'w-8 bg-orange-500'
                : 'w-2 bg-gray-300'
                }`}
            />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-6">
        <h2 className="text-2xl font-bold theme-text-heading mb-6">
          What would you like to order?
        </h2>

        {/* Empty State */}
        {categories.length === 0 ? (
          <EmptyState
            type="restaurant"
            title="No Categories Yet"
            description="This restaurant hasn't added any menu categories yet."
          />
        ) : (
          /* Category Grid */
          <div className="grid grid-cols-2 gap-4">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.id)}
                className="relative h-48 rounded-2xl overflow-hidden group"
              >
                {/* Category Image with Fallback */}
                <img
                  src={getCategoryImage(category)}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  onError={(e) => {
                    // If image fails to load, use fallback
                    const target = e.target as HTMLImageElement;
                    target.src = DEFAULT_FOOD_IMAGE;
                  }}
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                {/* Category Name */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white text-xl font-bold drop-shadow-lg">
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="text-white/90 text-sm mt-1 line-clamp-2">
                      {category.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

