import type { SizeVariant } from '../../services/api';

interface SizeVariantSelectorProps {
  variants: SizeVariant[];
  selectedVariantId: string | null;
  onSelect: (variant: SizeVariant) => void;
}

/**
 * Availability is per size: a 50ml and a 100ml bottle are different physical
 * items, so one selling out must not disable the other.
 */
const SizeVariantSelector = ({
  variants,
  selectedVariantId,
  onSelect,
}: SizeVariantSelectorProps) => {
  const anyAvailable = variants.some((v) => v.in_stock);

  return (
    <div>
      <h3
        id="size-selector-label"
        className="mb-3 text-xs font-body font-medium uppercase tracking-wider text-muted"
      >
        Select Size
      </h3>
      <div className="flex flex-wrap gap-3" role="group" aria-labelledby="size-selector-label">
        {variants.map((variant) => {
          const isSelected = selectedVariantId === variant.id;
          const disabled = !variant.in_stock;

          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => onSelect(variant)}
              disabled={disabled}
              aria-pressed={isSelected}
              aria-label={
                `${variant.size_ml} millilitres, Rs. ${variant.price_pkr.toLocaleString()}` +
                (disabled ? ', sold out' : variant.low_stock ? ', only a few left' : '')
              }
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
              {disabled ? (
                <div className="mt-1 text-[10px] font-body uppercase tracking-wider text-muted">
                  Sold out
                </div>
              ) : variant.low_stock ? (
                <div className="mt-1 text-[10px] font-body uppercase tracking-wider text-gold-soft">
                  Only a few left
                </div>
              ) : null}
            </button>
          );
        })}
      </div>
      {!anyAvailable && (
        <p className="mt-2 text-sm text-red-400" role="status">
          This product is currently out of stock.
        </p>
      )}
    </div>
  );
};

export default SizeVariantSelector;
