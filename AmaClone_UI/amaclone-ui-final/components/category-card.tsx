import Image from 'next/image';
import Link from 'next/link';

interface CategoryCardProps {
  category: {
    id: string;
    name: string;
    image?: string;
    description?: string;
  };
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link href={`/products?category=${category.id}`}>
      <div className="group relative overflow-hidden rounded-lg bg-white shadow-sm transition-all hover:shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          {category.image ? (
            <Image
              src={category.image}
              alt={category.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-orange-100 to-orange-200" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
            <h3 className="text-sm font-bold leading-tight">{category.name}</h3>
          </div>
        </div>
      </div>
    </Link>
  );
}
