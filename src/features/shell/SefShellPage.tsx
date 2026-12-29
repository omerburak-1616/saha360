import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell.tsx";
import type { ShellNavItem } from "../../components/layout/ShellNav.tsx";

const items: readonly ShellNavItem[] = [
  { label: "Şantiyeler", to: "/sef/santiyeler", icon: "building" },
  { label: "Personel", to: "/sef/personel", icon: "users" },
  { label: "Duyurular", to: "/sef/duyurular", icon: "megaphone" },
  { label: "Görevler", to: "/sef/gorevler", icon: "tasks" },
  { label: "Faaliyet", to: "/sef/faaliyet", icon: "clipboard" },
  { label: "Malzeme", to: "/sef/malzeme", icon: "package" },
  { label: "Talepler", to: "/sef/talepler", icon: "inbox" },
  { label: "Stok", to: "/sef/stok", icon: "layers" },
  { label: "Belgeler", to: "/sef/belgeler", icon: "file" },
  {
    label: "İş Güvenliği",
    to: "/sef/isg",
    icon: "shield",
    children: [
      { label: "Kontrol listesi", to: "/sef/isg/kontrol" },
      { label: "Tehlike", to: "/sef/isg/tehlike" },
      { label: "Olay", to: "/sef/isg/olay" },
      { label: "Düzeltici iş", to: "/sef/isg/duzeltici" },
    ],
  },
];

export function SefShellPage() {
  return (
    <AppShell roleLabel="Şantiye şefi" items={items}>
      <Outlet />
    </AppShell>
  );
}
