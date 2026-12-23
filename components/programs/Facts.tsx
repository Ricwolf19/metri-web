/** A program's key facts (level, days, length, where), as small mono pills. */
export const Facts = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-1.5">
    {items.map((item) => (
      <li
        key={item}
        className="rounded-full border border-ink-600 bg-ink-850 px-2.5 py-0.5 font-mono text-xs text-ink-200"
      >
        {item}
      </li>
    ))}
  </ul>
);
