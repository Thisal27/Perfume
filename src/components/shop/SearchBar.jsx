import { CloseIcon, SearchIcon } from '../ui/Icons';

export default function SearchBar({ value, onChange }) {
  return (
    <div className="group relative w-full">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-0 h-5 w-5 -translate-y-1/2 text-mist transition-colors group-focus-within:text-gold" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by perfume, brand or note…"
        aria-label="Search perfumes"
        className="w-full border-b border-line bg-transparent py-4 pr-10 pl-9 text-base text-ivory placeholder:text-mist/60 focus:border-gold focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute top-1/2 right-0 -translate-y-1/2 p-1 text-mist hover:text-gold"
          aria-label="Clear search"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
