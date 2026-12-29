import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell.tsx";
import type { ShellNavItem } from "../../components/layout/ShellNav.tsx";

const items: readonly ShellNavItem[] = [
  { label: "Özet", to: "/admin", icon: "grid", end: true },
  { label: "Şantiyeler", to: "/admin/santiyeler", icon: "building" },
  { label: "Personel", to: "/admin/personel", icon: "users" },
  { label: "Duyurular", to: "/admin/duyurular", icon: "megaphone" },
  { label: "Görevler", to: "/admin/gorevler", icon: "tasks" },
  { label: "Faaliyet", to: "/admin/faaliyet", icon: "clipboard" },
  { label: "Malzeme", to: "/admin/malzeme", icon: "package" },
  { label: "Talepler", to: "/admin/talepler", icon: "inbox" },
  { label: "Stok", to: "/admin/stok", icon: "layers" },
  { label: "Gelir-Gider", to: "/admin/finans", icon: "wallet" },
  { label: "Belgeler", to: "/admin/belgeler", icon: "file" },
  {
    label: "İş Güvenliği",
    to: "/admin/isg",
    icon: "shield",
    children: [
      { label: "Kontrol listesi", to: "/admin/isg/kontrol" },
      { label: "Tehlike", to: "/admin/isg/tehlike" },
      { label: "Olay", to: "/admin/isg/olay" },
      { label: "Düzeltici iş", to: "/admin/isg/duzeltici" },
    ],
  },
];

export function AdminShellPage() {
  return (
    <AppShell roleLabel="Admin" items={items}>
      <Outlet />
    </AppShell>
  );
}
