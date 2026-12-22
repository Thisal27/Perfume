import { CheckIcon } from '../ui/Icons';

function FilterGroup({ title, options, selected, onToggle, counts }) {
  return (
    <fieldset>
      <legend className="mb-5 text-[11px] tracking-[0.3em] text-ivory uppercase">{title}</legend>
      <ul className="space-y-3">
        {options.map((opt) => {
          const checked = selected.includes(opt);
          return (
            <li key={opt}>
              <label className="group flex cursor-pointer items-center gap-3 text-sm">
                <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => onToggle(opt)} />
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border transition-colors duration-300 peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${
                    checked ? 'border-gold bg-gold text-ink' : 'border-mist/50 group-hover:border-gold'
                  }`}
                >
                  {checked && <CheckIcon className="h-3 w-3" strokeWidth={2.2} />}
                </span>
                <span className={`flex-1 transition-colors ${checked ? 'text-gold' : 'text-mist group-hover:text-ivory'}`}>{opt}</span>
                <span className="text-xs text-mist/60">{counts[opt] ?? 0}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

/** Gender + fragrance family + brand filters for the shop. */
export default function FilterPanel({ genders, selectedGenders, onToggleGender, genderCounts, brands, categories, selectedBrands, selectedCategories, onToggleBrand, onToggleCategory, brandCounts, categoryCounts, onClear, hasFilters }) {
  return (
    <div className="space-y-10">
      <FilterGroup title="For" options={genders} selected={selectedGenders} onToggle={onToggleGender} counts={genderCounts} />
      <span className="block h-px bg-line" />
      <FilterGroup title="Fragrance family" options={categories} selected={selectedCategories} onToggle={onToggleCategory} counts={categoryCounts} />
      <span className="block h-px bg-line" />
      <FilterGroup title="Brand" options={brands} selected={selectedBrands} onToggle={onToggleBrand} counts={brandCounts} />
      {hasFilters && (
        <button type="button" onClick={onClear} className="border-b border-gold/40 pb-1 text-[11px] tracking-[0.25em] text-gold uppercase hover:border-gold">
          Clear all filters
        </button>
      )}
    </div>
  );
}
