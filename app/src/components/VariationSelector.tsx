import "./VariationSelector.css";

interface VariationSelectorProps {
  count: number;
  onCountChange: (n: number) => void;
}

const VARIATION_COUNTS = [1, 2, 3, 4] as const;

export function VariationSelector({
  count,
  onCountChange,
}: VariationSelectorProps) {
  return (
    <section className="variationSelector" data-testid="variation-selector">
      <div className="variationSelectorHeader">
        <span>⊞ 생성이미지 수</span>
        <div className="variationSelectorCount" data-testid="variation-count">
          {count}
        </div>
      </div>

      <div className="variationSelectorButtons" role="group" aria-label="Variation count">
        {VARIATION_COUNTS.map((value) => (
          <button
            key={value}
            type="button"
            className={
              value === count
                ? "variationSelectorButton isActive"
                : "variationSelectorButton"
            }
            onClick={() => onCountChange(value)}
          >
            {value}
          </button>
        ))}
      </div>

    </section>
  );
}
