function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toLocaleUpperCase("tr-TR");
}

export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-helper font-semibold text-accent ring-1 ring-accent/20 ring-inset"
    >
      {initials(name)}
    </span>
  );
}

/** Tablo hücresinde kişi: baş harfler ve ad. Atama yoksa yalnızca çizgi. */
export function Person({ name }: { name: string }) {
  if (name === "—") {
    return name;
  }
  return (
    <span className="flex items-center gap-3">
      <Avatar name={name} />
      <span className="min-w-0 sm:whitespace-nowrap">{name}</span>
    </span>
  );
}
