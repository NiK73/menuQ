'use client';

export interface Category {
  id: string;
  name: string;
  image: string;
  description?: string;
}

interface CategoryCardProps {
  category: Category;
  onClick?: (categoryId: string) => void;
}

export default function CategoryCard({ category, onClick }: CategoryCardProps) {
  return (
    <button
      onClick={() => onClick?.(category.id)}
      className="relative h-48 rounded-2xl overflow-hidden group"
    >
      {/* Category Image */}
      <img
        src={category.image}
        alt={category.name}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

      {/* Category Name */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className="text-white text-xl font-bold drop-shadow-lg text-left">
          {category.name}
        </h3>
        {category.description && (
          <p className="text-white/90 text-sm mt-1 drop-shadow-lg text-left">
            {category.description}
          </p>
        )}
      </div>

      {/* Hover Effect */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
    </button>
  );
}

