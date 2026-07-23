import type { SizeVariant } from '../../services/api';

interface SizeVariantSelectorProps {
  variants: SizeVariant[];
  selectedVariantId: string | null;
  stockQuantity: number;
  onSelect: (variant: SizeVariant) => void;
}

const SizeVariantSelector = ({
  variants,
  selectedVariantId,
  stockQuantity,
  onSelect,
}: SizeVariantSelectorProps) => {
  const outOfStock = stockQuantity === 0;

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-charcoal-600">Select Size</h3>
      <div className="flex flex-wrap gap-3">
        {variants.map((variant) => {
          const isSelected = selectedVariantId === variant.id;
          const disabled = outOfStock;

          return (
            <button
              key={variant.id}
              onClick={() => onSelect(variant)}
              disabled={disabled}
              className={`min-w-[100px] flex-1 rounded-lg border-2 p-3 text-center transition-all duration-200 ${
                isSelected
                  ? 'border-gold-400 bg-gold-50'
                  : disabled
                    ? 'border-charcoal-200 bg-charcoal-50 opacity-50 cursor-not-allowed'
                    : 'border-cream-200 hover:border-gold-300 bg-white'
              }`}
            >
              <div className="text-sm font-semibold text-charcoal-700">{variant.size_ml}ml</div>
              <div className="text-sm font-bold text-gold-600">
                Rs. {variant.price_pkr.toLocaleString()}
              </div>
            </button>
          );
        })}
      </div>
      {outOfStock && (
        <p className="mt-2 text-sm text-red-500">This product is currently out of stock.</p>
      )}
    </div>
  );
};

export default SizeVariantSelector;
