'use client';

export interface SubCategory {
  id: string;
  name: string;
  image?: string;
}

interface SubCategoryTabsProps {
  subCategories: SubCategory[];
  activeSubCategory: string | null;
  onSubCategoryChange: (subCategoryId: string) => void;
}

export default function SubCategoryTabs({
  subCategories,
  activeSubCategory,
  onSubCategoryChange,
}: SubCategoryTabsProps) {
  if (subCategories.length === 0) return null;

  return (
    <div className="bg-white py-4 px-4">
      <div className="flex gap-4 overflow-x-auto scrollbar-hide">
        {subCategories.map((subCat) => (
          <button
            key={subCat.id}
            onClick={() => onSubCategoryChange(subCat.id)}
            className="flex flex-col items-center flex-shrink-0"
          >
            {/* Image */}
            {subCat.image && (
              <div className="w-20 h-20 rounded-xl overflow-hidden mb-2 bg-gradient-to-br from-orange-400 to-orange-600">
                <img
                  src={subCat.image}
                  alt={subCat.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            
            {/* Name */}
            <span
              className={`text-sm font-medium ${
                activeSubCategory === subCat.id
                  ? 'text-orange-500'
                  : 'text-gray-700'
              }`}
            >
              {subCat.name}
            </span>
            
            {/* Active Indicator */}
            {activeSubCategory === subCat.id && (
              <div className="w-12 h-0.5 bg-orange-500 mt-1 rounded-full" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

