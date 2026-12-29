import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { formatTrToday } from "../../lib/format.ts";
import { readPreference, savePreference, setThemeChoice, useTheme } from "../../lib/theme.ts";
import { Icon } from "../ui/Icon.tsx";
import { AccountMenu } from "./AccountMenu.tsx";
import { Brand } from "./Brand.tsx";
import { ShellNav } from "./ShellNav.tsx";
import type { ShellNavItem } from "./ShellNav.tsx";

type AppShellProps = {
  roleLabel: string;
  /** Rolün hangi kayıtları gördüğünü anlatan kısa cümle. */
  accessNote: string;
  items: readonly ShellNavItem[];
  children: ReactNode;
};

const MENU_KEY = "saha360.menu";

function isWithin(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

function currentSection(items: readonly ShellNavItem[], pathname: string): string[] {
  const item = items.find((entry) =>
    entry.end ? pathname === entry.to : isWithin(pathname, entry.to),
  );
  if (!item) {
    return [];
  }
  const child = item.children?.find((entry) => isWithin(pathname, entry.to));
  return child ? [item.label, child.label] : [item.label];
}

const iconButton =
  "size-11 shrink-0 cursor-pointer items-center justify-center rounded-control border border-line bg-surface text-navy transition-colors hover:border-accent hover:text-accent";

const tabClass =
  "flex h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 text-[0.75rem] font-semibold transition-colors";

export function AppShell({ roleLabel, accessNote, items, children }: AppShellProps) {
  const { pathname } = useLocation();
  const { resolved } = useTheme();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [collapsed, setCollapsed] = useState(() => readPreference(MENU_KEY) === "dar");
  const section = [roleLabel, ...currentSection(items, pathname)];
  const tabs = items.filter((item) => item.tab);

  // Masaüstü genişliğinde panel gizlenir; açık kalırsa sayfa tıklanamaz olur.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeDrawer = () => drawerRef.current?.close();
    desktop.addEventListener("change", closeDrawer);
    return () => desktop.removeEventListener("change", closeDrawer);
  }, []);

  function toggleCollapsed() {
    savePreference(MENU_KEY, collapsed ? null : "dar");
    setCollapsed(!collapsed);
  }

  const toggleLabel = collapsed ? "Menüyü genişlet" : "Menüyü daralt";
  const themeLabel = resolved === "dark" ? "Açık temaya geç" : "Koyu temaya geç";

  return (
    <div className="min-h-svh bg-canvas text-ink lg:flex">
      <aside
        id="kenar-menu"
        className={`blueprint sticky top-0 z-40 hidden h-svh shrink-0 flex-col overflow-hidden border-r border-white/5 transition-[width] duration-200 ease-out lg:flex ${
          collapsed ? "w-[72px]" : "w-68"
        }`}
      >
        <div className="flex h-18 shrink-0 items-center border-b border-white/10 px-4">
          <Brand caption="Şantiye yönetimi" iconOnly={collapsed} />
        </div>
        <nav
          aria-label="Ana menü"
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-5 [scrollbar-width:none]"
        >
          <ShellNav items={items} collapsed={collapsed} />
        </nav>
        <AccessNote roleLabel={roleLabel} note={accessNote} iconOnly={collapsed} />
      </aside>

      <dialog
        ref={drawerRef}
        id="mobil-menu"
        aria-label="Ana menü"
        className="blueprint drawer m-0 h-dvh w-80 max-w-[88vw] p-0 shadow-raised lg:hidden"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-18 shrink-0 items-center justify-between border-b border-white/10 px-4">
            <Brand caption="Şantiye yönetimi" />
            <button
              type="button"
              aria-label="Menüyü kapat"
              className="flex size-11 cursor-pointer items-center justify-center rounded-control transition-colors hover:bg-white/10"
              onClick={() => drawerRef.current?.close()}
            >
              <Icon name="close" className="size-6" />
            </button>
          </div>
          <nav aria-label="Ana menü" className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
            <ShellNav items={items} onNavigate={() => drawerRef.current?.close()} />
          </nav>
          <AccessNote roleLabel={roleLabel} note={accessNote} />
        </div>
      </dialog>

      <div className="min-w-0 flex-1 pb-16 lg:pb-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 sm:h-18 lg:px-8">
          <button
            type="button"
            aria-label={toggleLabel}
            title={toggleLabel}
            aria-expanded={!collapsed}
            aria-controls="kenar-menu"
            className={`hidden lg:flex ${iconButton}`}
            onClick={toggleCollapsed}
          >
            <Icon name="panel" className="size-5.5" />
          </button>
          <p className="min-w-0 flex-1 truncate text-body">
            {section.map((label, index) => (
              <span
                key={label}
                className={
                  index < section.length - 1
                    ? "hidden text-muted sm:inline"
                    : "font-semibold text-navy"
                }
              >
                {label}
                {index < section.length - 1 ? <span className="px-2">/</span> : null}
              </span>
            ))}
          </p>
          <p className="hidden items-center gap-2 text-helper text-muted lg:flex">
            <Icon name="calendar" className="size-4" />
            {formatTrToday()}
          </p>
          <button
            type="button"
            aria-label={themeLabel}
            title={themeLabel}
            className={`flex ${iconButton}`}
            onClick={() => setThemeChoice(resolved === "dark" ? "light" : "dark")}
          >
            <Icon name={resolved === "dark" ? "sun" : "moon"} />
          </button>
          <AccountMenu roleLabel={roleLabel} />
        </header>
        <main className="mx-auto w-full max-w-[1440px] min-w-0 px-4 py-6 lg:px-8 lg:py-8">
          <div key={pathname} className="page-enter">
            {children}
          </div>
        </main>
      </div>

      <nav
        aria-label="Sık kullanılanlar"
        className="fixed inset-x-0 bottom-0 z-30 grid auto-cols-fr grid-flow-col border-t border-line bg-surface px-1 shadow-raised lg:hidden"
      >
        {tabs.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `${tabClass} ${isActive ? "text-accent" : "text-muted hover:text-ink"}`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    isActive ? "bg-accent-soft" : ""
                  }`}
                >
                  <Icon name={item.icon} className="size-5.5" />
                </span>
                <span className="max-w-full truncate px-1">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-controls="mobil-menu"
          className={`${tabClass} text-muted hover:text-ink`}
          onClick={() => drawerRef.current?.showModal()}
        >
          <span className="flex h-7 w-12 items-center justify-center">
            <Icon name="menu" className="size-5.5" />
          </span>
          Menü
        </button>
      </nav>
    </div>
  );
}

function AccessNote({
  roleLabel,
  note,
  iconOnly = false,
}: {
  roleLabel: string;
  note: string;
  iconOnly?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center gap-3 border-t border-white/10 px-4 py-4 whitespace-nowrap">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-white/10 text-spark">
        <Icon name="lock" />
      </span>
      <span
        className={`min-w-0 text-helper transition-opacity duration-150 ${iconOnly ? "opacity-0" : "opacity-100"}`}
      >
        <span className="block font-semibold">{roleLabel}</span>
        <span className="block text-sidebar-muted">{note}</span>
      </span>
    </div>
  );
}
