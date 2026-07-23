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
      <h3 className="mb-3 text-xs font-body font-medium uppercase tracking-wider text-muted">Select Size</h3>
      <div className="flex flex-wrap gap-3">
        {variants.map((variant) => {
          const isSelected = selectedVariantId === variant.id;
          const disabled = outOfStock;

          return (
            <button
              key={variant.id}
              onClick={() => onSelect(variant)}
              disabled={disabled}
              className={`min-w-[100px] flex-1 p-3 text-center transition-all duration-200 ${
                isSelected
                  ? 'border border-gold bg-gold/10 text-gold'
                  : disabled
                    ? 'border border-gold-soft/20 bg-ink-raised opacity-40 cursor-not-allowed text-muted'
                    : 'border border-gold-soft/30 bg-ink-raised text-cream hover:border-gold-soft'
              }`}
              style={{ borderRadius: '2px' }}
            >
              <div className="text-sm font-body font-medium">{variant.size_ml}ml</div>
              <div className="text-sm font-display font-semibold text-gold mt-1">
                Rs. {variant.price_pkr.toLocaleString()}
              </div>
            </button>
          );
        })}
      </div>
      {outOfStock && (
        <p className="mt-2 text-sm text-red-400">This product is currently out of stock.</p>
      )}
    </div>
  );
};

export default SizeVariantSelector;
