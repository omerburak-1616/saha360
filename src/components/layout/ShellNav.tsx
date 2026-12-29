import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Icon } from "../ui/Icon.tsx";
import type { IconName } from "../ui/Icon.tsx";

export type ShellNavItem = {
  label: string;
  to: string;
  icon: IconName;
  /** Menüde aynı başlık altında toplanan işler. */
  group: string;
  /** Telefonda alt çubukta da duran, en sık açılan ekran. */
  tab?: boolean;
  end?: boolean;
  children?: readonly { label: string; to: string }[];
};

type ShellNavProps = {
  items: readonly ShellNavItem[];
  collapsed?: boolean;
  onNavigate?: () => void;
};

type Hint = { label: string; top: number };

function linkClass(isActive: boolean): string {
  return [
    "relative flex h-11 min-w-0 scroll-my-4 lg:h-10 flex-1 items-center gap-3 overflow-hidden rounded-control px-3 text-body whitespace-nowrap transition-colors duration-150",
    "before:absolute before:inset-y-2.5 before:left-0 before:w-1 before:rounded-full before:bg-spark before:transition-opacity before:duration-150",
    isActive
      ? "bg-white/12 font-semibold text-sidebar-ink ring-1 ring-white/10 ring-inset before:opacity-100"
      : "text-sidebar-muted before:opacity-0 hover:bg-white/8 hover:text-sidebar-ink",
  ].join(" ");
}

function groupItems(items: readonly ShellNavItem[]): { name: string; items: ShellNavItem[] }[] {
  const groups: { name: string; items: ShellNavItem[] }[] = [];
  for (const item of items) {
    const current = groups.find((group) => group.name === item.group);
    if (current) {
      current.items.push(item);
    } else {
      groups.push({ name: item.group, items: [item] });
    }
  }
  return groups;
}

export function ShellNav({ items, collapsed = false, onNavigate }: ShellNavProps) {
  const { pathname } = useLocation();
  const rootRef = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [hint, setHint] = useState<Hint | null>(null);

  // Alt menüdeki açık ekran, menü uzunsa görünür alanın altında kalmasın.
  useEffect(() => {
    const links = rootRef.current?.querySelectorAll('[aria-current="page"]');
    links?.[links.length - 1]?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  function showHint(label: string, element: HTMLElement) {
    if (collapsed) {
      const box = element.getBoundingClientRect();
      setHint({ label, top: box.top + box.height / 2 });
    }
  }

  return (
    <>
      <div ref={rootRef} className="flex flex-col gap-4">
        {groupItems(items).map((group) => (
          <div key={group.name}>
            <p
              className={`relative mb-1.5 h-5 px-3 text-helper whitespace-nowrap text-sidebar-muted/75 ${
                collapsed
                  ? "after:absolute after:inset-x-3 after:top-1/2 after:h-px after:bg-white/15"
                  : ""
              }`}
            >
              <span className={collapsed ? "sr-only" : ""}>{group.name}</span>
            </p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const submenu = collapsed ? undefined : item.children;
                const open = opened[item.to] ?? pathname.startsWith(`${item.to}/`);
                return (
                  <li key={item.to}>
                    <div className="flex items-center gap-1">
                      <NavLink
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) => linkClass(isActive)}
                        onClick={() => {
                          setHint(null);
                          onNavigate?.();
                        }}
                        onMouseEnter={(event) => showHint(item.label, event.currentTarget)}
                        onMouseLeave={() => setHint(null)}
                        onFocus={(event) => showHint(item.label, event.currentTarget)}
                        onBlur={() => setHint(null)}
                      >
                        <Icon name={item.icon} className="size-5.5" />
                        <span
                          className={`transition-opacity duration-150 ${collapsed ? "opacity-0" : "opacity-100"}`}
                        >
                          {item.label}
                        </span>
                      </NavLink>
                      {submenu ? (
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-label={`${item.label} alt menüsü`}
                          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-control text-sidebar-muted lg:size-10 transition-colors hover:bg-white/10 hover:text-sidebar-ink"
                          onClick={() => setOpened({ ...opened, [item.to]: !open })}
                        >
                          <Icon
                            name="chevronDown"
                            className={`size-5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                          />
                        </button>
                      ) : null}
                    </div>
                    {submenu ? (
                      <div
                        inert={!open}
                        className={`grid transition-[grid-template-rows,opacity] duration-200 ${
                          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <ul className="ml-6 flex min-h-0 flex-col overflow-hidden border-l border-white/15 pl-2">
                          {submenu.map((child) => (
                            <li key={child.to} className="mt-1 flex">
                              <NavLink
                                to={child.to}
                                className={({ isActive }) => linkClass(isActive)}
                                onClick={onNavigate}
                              >
                                {child.label}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {collapsed && hint ? (
        <span
          aria-hidden="true"
          className="pointer-events-none fixed left-20 z-50 -translate-y-1/2 rounded-control bg-ink px-3 py-1.5 text-helper font-semibold whitespace-nowrap text-canvas shadow-raised"
          style={{ top: hint.top }}
        >
          {hint.label}
        </span>
      ) : null}
    </>
  );
}
