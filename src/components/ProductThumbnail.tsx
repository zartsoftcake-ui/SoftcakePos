import { useState } from 'react';
import { CakeSlice, Coffee, Croissant, Layers } from 'lucide-react';
import { Product } from '../types/pos';

interface ProductThumbnailProps {
  product: Pick<Product, 'name' | 'category' | 'imageUrl'>;
  size?: 'sm' | 'md';
}

export function ProductThumbnail({ product, size = 'md' }: ProductThumbnailProps) {
  const [imgError, setImgError] = useState(false);

  const renderFallbackIcon = () => {
    const iconClass = size === 'sm' ? 'w-4 h-4 text-rose-700/80' : 'w-6 h-6 text-rose-700/80';
    switch (product.category) {
      case 'เค้กชิ้น':
        return <CakeSlice className={iconClass} aria-hidden="true" />;
      case 'บานอฟฟี่':
        return <Coffee className={iconClass} aria-hidden="true" />;
      case 'โรลเครป':
        return <Croissant className={iconClass} aria-hidden="true" />;
      case 'เครปเค้ก':
        return <Layers className={iconClass} aria-hidden="true" />;
      default:
        return <CakeSlice className={iconClass} aria-hidden="true" />;
    }
  };

  const containerSize =
    size === 'sm' ? 'w-10 h-10 rounded-md' : 'w-full aspect-[4/3] rounded-lg';

  if (product.imageUrl && !imgError) {
    return (
      <div className={`${containerSize} overflow-hidden bg-stone-100 border border-stone-200/80 shrink-0`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${containerSize} bg-gradient-to-br from-rose-50/90 via-[#FBF7F5] to-stone-100 border border-rose-200/60 flex flex-col items-center justify-center gap-1.5 shrink-0`}
    >
      {renderFallbackIcon()}
      {size === 'md' && (
        <span className="text-[11px] font-medium text-stone-600 px-2 truncate max-w-full">
          {product.category}
        </span>
      )}
    </div>
  );
}
