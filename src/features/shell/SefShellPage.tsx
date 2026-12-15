import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell.tsx";
import type { ShellNavItem } from "../../components/layout/AppShell.tsx";

const items: readonly ShellNavItem[] = [
  { label: "Şantiyeler", to: "/sef/santiyeler" },
  { label: "Personel", to: "/sef/personel" },
  { label: "Duyurular", to: "/sef/duyurular" },
  { label: "Görevler", to: "/sef/gorevler" },
  { label: "Faaliyet", to: "/sef/faaliyet" },
  { label: "Malzeme", to: "/sef/malzeme" },
  { label: "Talepler", to: "/sef/talepler" },
  { label: "Stok", to: "/sef/stok" },
  { label: "Belgeler", to: "/sef/belgeler" },
  { label: "İş Güvenliği", to: "/sef/isg" },
];

export function SefShellPage() {
  return (
    <AppShell roleLabel="Şantiye şefi" items={items}>
      <Outlet />
    </AppShell>
  );
}
