"use client";

import { SearchIcon, XIcon } from "@/components/icons";
import { useT } from "@/lib/i18n";

/** A library's search box: 16 px text (iOS zooms into a smaller field), and a
 * cross that empties it. */
export const LibrarySearch = ({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}) => {
  const t = useT();
  return (
    <div className="relative">
      <SearchIcon
        size={18}
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-400"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        enterKeyHint="search"
        className="h-11 w-full rounded-field border border-ink-600 bg-ink-900 pr-10 pl-10 text-base text-ink-50 placeholder:text-ink-400 focus:border-brand/60 focus:ring-2 focus:ring-brand/30 focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t("library.clearSearch")}
          className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-400 hover:bg-ink-800 hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
        >
          <XIcon size={16} />
        </button>
      )}
    </div>
  );
};
