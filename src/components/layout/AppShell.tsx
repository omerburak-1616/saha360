import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { readPreference, savePreference } from "../../lib/theme.ts";
import { Icon } from "../ui/Icon.tsx";
import { AccountMenu } from "./AccountMenu.tsx";
import { Brand } from "./Brand.tsx";
import { ShellNav } from "./ShellNav.tsx";
import type { ShellNavItem } from "./ShellNav.tsx";

type AppShellProps = {
  roleLabel: string;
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

export function AppShell({ roleLabel, items, children }: AppShellProps) {
  const { pathname } = useLocation();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [collapsed, setCollapsed] = useState(() => readPreference(MENU_KEY) === "dar");
  const section = currentSection(items, pathname);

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
  const iconButton =
    "size-11 shrink-0 cursor-pointer items-center justify-center rounded-card border border-line text-navy transition-colors hover:border-accent hover:bg-accent-soft";

  return (
    <div className="min-h-svh bg-canvas text-ink lg:flex">
      <aside
        id="kenar-menu"
        className={`sticky top-0 z-40 hidden h-svh shrink-0 flex-col overflow-hidden bg-sidebar text-sidebar-ink transition-[width] duration-200 ease-out lg:flex ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center px-4">
          <Brand caption={roleLabel} iconOnly={collapsed} />
        </div>
        <nav aria-label="Ana menü" className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4 [scrollbar-width:none]">
          <ShellNav items={items} collapsed={collapsed} />
        </nav>
      </aside>

      <dialog
        ref={drawerRef}
        id="mobil-menu"
        aria-label="Ana menü"
        className="drawer m-0 h-dvh w-72 max-w-[85vw] bg-sidebar p-0 text-sidebar-ink shadow-raised lg:hidden"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 shrink-0 items-center justify-between px-4">
            <Brand caption={roleLabel} />
            <button
              type="button"
              aria-label="Menüyü kapat"
              className="flex size-11 cursor-pointer items-center justify-center rounded-card transition-colors hover:bg-white/10"
              onClick={() => drawerRef.current?.close()}
            >
              <Icon name="close" className="size-6" />
            </button>
          </div>
          <nav aria-label="Ana menü" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
            <ShellNav items={items} onNavigate={() => drawerRef.current?.close()} />
          </nav>
        </div>
      </dialog>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 lg:px-6">
          <button
            type="button"
            aria-label="Menüyü aç"
            aria-haspopup="dialog"
            aria-controls="mobil-menu"
            className={`flex lg:hidden ${iconButton}`}
            onClick={() => drawerRef.current?.showModal()}
          >
            <Icon name="menu" className="size-6" />
          </button>
          <button
            type="button"
            aria-label={toggleLabel}
            title={toggleLabel}
            aria-expanded={!collapsed}
            aria-controls="kenar-menu"
            className={`hidden lg:flex ${iconButton}`}
            onClick={toggleCollapsed}
          >
            <Icon name="panel" className="size-6" />
          </button>
          <p className="min-w-0 flex-1 truncate text-title font-semibold text-navy">
            {section.map((label, index) => (
              <span key={label} className={index < section.length - 1 ? "font-normal text-muted" : ""}>
                {label}
                {index < section.length - 1 ? " / " : ""}
              </span>
            ))}
          </p>
          <AccountMenu roleLabel={roleLabel} />
        </header>
        <main className="mx-auto w-full max-w-[1280px] min-w-0 px-4 py-6 lg:px-6">
          <div key={pathname} className="page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
