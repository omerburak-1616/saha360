import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell.tsx";
import type { ShellNavItem } from "../../components/layout/AppShell.tsx";

const items: readonly ShellNavItem[] = [
  { label: "Görevlerim", to: "/calisan/gorevler" },
  { label: "Duyurular", to: "/calisan/duyurular" },
  { label: "Faaliyet", to: "/calisan/faaliyet" },
  { label: "Taleplerim", to: "/calisan/talepler" },
  { label: "Belgeler", to: "/calisan/belgeler" },
  { label: "İş Güvenliği", to: "/calisan/isg" },
];

export function CalisanShellPage() {
  return (
    <AppShell roleLabel="Çalışan" items={items}>
      <Outlet />
    </AppShell>
  );
}
