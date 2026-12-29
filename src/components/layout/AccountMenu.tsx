import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSession } from "../../features/auth/session-state.ts";
import { Button } from "../ui/Button.tsx";
import { Icon } from "../ui/Icon.tsx";
import { ThemeSwitch } from "./ThemeSwitch.tsx";

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toLocaleUpperCase("tr-TR");
}

export function AccountMenu({ roleLabel }: { roleLabel: string }) {
  const navigate = useNavigate();
  const { profile, signOut } = useSession();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = profile?.full_name ?? "";

  useEffect(() => {
    if (!open) {
      return;
    }
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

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
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="hesap-menusu"
        aria-label={`Hesap menüsü: ${name}`}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 cursor-pointer items-center gap-3 rounded-card px-2 text-left transition-colors hover:bg-canvas"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-accent-soft text-helper font-semibold text-accent">
          {initials(name)}
        </span>
        <span className="hidden max-w-48 sm:block">
          <span className="block truncate text-helper font-semibold">{name}</span>
          <span className="block text-helper text-muted">{roleLabel}</span>
        </span>
        <Icon
          name="chevronDown"
          className={`size-4 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div
          id="hesap-menusu"
          className="pop-enter absolute top-full right-0 z-40 mt-2 flex w-72 max-w-[calc(100vw-32px)] flex-col gap-4 rounded-card border border-line bg-surface p-card shadow-raised"
        >
          <div className="min-w-0">
            <p className="font-semibold break-words">{name}</p>
            <p className="text-helper text-muted">{roleLabel}</p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-helper font-semibold">Tema</p>
            <ThemeSwitch />
          </div>
          <Link
            to="/"
            className="flex min-h-11 items-center gap-2 rounded-card px-2 text-body transition-colors hover:bg-canvas"
          >
            <Icon name="home" className="size-5 text-muted" />
            Ana sayfa
          </Link>
          <Button
            variant="secondary"
            icon="logout"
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
      ) : null}
    </div>
  );
}
