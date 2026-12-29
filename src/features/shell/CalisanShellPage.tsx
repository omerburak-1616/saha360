import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell.tsx";
import type { ShellNavItem } from "../../components/layout/ShellNav.tsx";

const items: readonly ShellNavItem[] = [
  { label: "Görevlerim", to: "/calisan/gorevler", icon: "tasks" },
  { label: "Duyurular", to: "/calisan/duyurular", icon: "megaphone" },
  { label: "Faaliyet", to: "/calisan/faaliyet", icon: "clipboard" },
  { label: "Taleplerim", to: "/calisan/talepler", icon: "inbox" },
  { label: "Belgeler", to: "/calisan/belgeler", icon: "file" },
  {
    label: "İş Güvenliği",
    to: "/calisan/isg",
    icon: "shield",
    children: [
      { label: "Kontrol listesi", to: "/calisan/isg/kontrol" },
      { label: "Tehlike", to: "/calisan/isg/tehlike" },
      { label: "Olay", to: "/calisan/isg/olay" },
      { label: "Düzeltici iş", to: "/calisan/isg/duzeltici" },
    ],
  },
];

export function CalisanShellPage() {
  return (
    <AppShell roleLabel="Çalışan" items={items}>
      <Outlet />
    </AppShell>
  );
}
