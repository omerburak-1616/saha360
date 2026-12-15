import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell.tsx";
import type { ShellNavItem } from "../../components/layout/AppShell.tsx";

const items: readonly ShellNavItem[] = [
  { label: "Özet", to: "/admin", end: true },
  { label: "Şantiyeler", to: "/admin/santiyeler" },
  { label: "Personel", to: "/admin/personel" },
  { label: "Duyurular", to: "/admin/duyurular" },
  { label: "Görevler", to: "/admin/gorevler" },
  { label: "Faaliyet", to: "/admin/faaliyet" },
  { label: "Malzeme", to: "/admin/malzeme" },
  { label: "Talepler", to: "/admin/talepler" },
  { label: "Stok", to: "/admin/stok" },
  { label: "Gelir-Gider", to: "/admin/finans" },
  { label: "Belgeler", to: "/admin/belgeler" },
  { label: "İş Güvenliği", to: "/admin/isg" },
];

export function AdminShellPage() {
  return (
    <AppShell roleLabel="Admin" items={items}>
      <Outlet />
    </AppShell>
  );
}
