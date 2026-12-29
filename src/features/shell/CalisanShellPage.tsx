import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell.tsx";
import type { ShellNavItem } from "../../components/layout/ShellNav.tsx";

const items: readonly ShellNavItem[] = [
  { label: "Görevlerim", to: "/calisan/gorevler", icon: "tasks", group: "İşlerim", tab: true },
  { label: "Duyurular", to: "/calisan/duyurular", icon: "megaphone", group: "Şantiyem", tab: true },
  { label: "Faaliyet", to: "/calisan/faaliyet", icon: "clipboard", group: "Şantiyem" },
  { label: "Taleplerim", to: "/calisan/talepler", icon: "inbox", group: "İşlerim", tab: true },
  { label: "Belgeler", to: "/calisan/belgeler", icon: "file", group: "Şantiyem" },
  {
    label: "İş Güvenliği",
    to: "/calisan/isg",
    icon: "shield",
    group: "Güvenlik",
    tab: true,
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
    <AppShell roleLabel="Çalışan" accessNote="Kendi görev ve talepleri" items={items}>
      <Outlet />
    </AppShell>
  );
}
