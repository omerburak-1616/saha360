import { useState } from "react";
import type { ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSession } from "../../features/auth/session-state.ts";
import { Button } from "../ui/Button.tsx";

export type ShellNavItem = {
  label: string;
  to: string;
  end?: boolean;
};

type AppShellProps = {
  roleLabel: string;
  items: readonly ShellNavItem[];
  children: ReactNode;
};

export function AppShell({ roleLabel, items, children }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <div className="lg:flex">
        <header className="border-b border-ink/10 bg-surface lg:hidden">
          <div className="flex items-center justify-between gap-4 px-4 py-4">
            <div>
              <p className="text-helper text-muted">Saha360</p>
              <p className="text-body font-semibold">{roleLabel}</p>
              <Link to="/" className="text-helper text-muted">
                Ana sayfa
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <SignOutButton />
              <button
                type="button"
                className="rounded-card px-4 py-2 text-body font-semibold"
                aria-expanded={menuOpen}
                aria-controls="kabuk-menu"
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? "Menüyü kapat" : "Menü"}
              </button>
            </div>
          </div>
          {menuOpen ? (
            <nav id="kabuk-menu" aria-label="Ana menü" className="border-t border-ink/10 px-4 py-4">
              <ShellNav items={items} onNavigate={() => setMenuOpen(false)} />
            </nav>
          ) : null}
        </header>

        <aside className="hidden w-[240px] shrink-0 border-r border-ink/10 bg-surface lg:flex lg:flex-col">
          <div className="sticky top-0 flex h-svh flex-col px-4 py-4">
            <p className="text-helper text-muted">Saha360</p>
            <p className="text-body font-semibold">{roleLabel}</p>
            <nav aria-label="Ana menü" className="mt-6">
              <ShellNav items={items} />
            </nav>
            <div className="mt-auto flex flex-col gap-4">
              <Link to="/" className="text-helper text-muted">
                Ana sayfa
              </Link>
              <SignOutButton fullWidth />
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full min-w-0 max-w-[1120px] px-4 py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

function SignOutButton({ fullWidth = false }: { fullWidth?: boolean }) {
  const navigate = useNavigate();
  const { signOut } = useSession();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSignOut() {
    setPending(true);
    setError(null);
    try {
      await signOut();
      navigate("/giris", { replace: true });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Çıkış yapılamadı.");
      setPending(false);
    }
  }

  return (
    <div className={fullWidth ? "flex flex-col gap-2" : undefined}>
      <Button
        variant="secondary"
        className={fullWidth ? "w-full" : undefined}
        disabled={pending}
        onClick={() => {
          void onSignOut();
        }}
      >
        {pending ? "Çıkış yapılıyor" : "Çıkış"}
      </Button>
      {error ? (
        <p role="alert" className="text-helper text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function ShellNav({
  items,
  onNavigate,
}: {
  items: readonly ShellNavItem[];
  onNavigate?: () => void;
}) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [
                "block rounded-card px-4 py-2 text-body hover:bg-canvas",
                isActive ? "bg-canvas font-semibold" : "",
              ].join(" ")
            }
            onClick={onNavigate}
          >
            {item.label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
