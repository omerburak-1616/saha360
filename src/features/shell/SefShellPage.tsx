import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell.tsx";
import type { ShellNavItem } from "../../components/layout/ShellNav.tsx";

const items: readonly ShellNavItem[] = [
  { label: "Şantiyeler", to: "/sef/santiyeler", icon: "building", group: "Genel bakış", tab: true },
  { label: "Personel", to: "/sef/personel", icon: "users", group: "Genel bakış" },
  { label: "Duyurular", to: "/sef/duyurular", icon: "megaphone", group: "Saha" },
  { label: "Görevler", to: "/sef/gorevler", icon: "tasks", group: "Saha", tab: true },
  { label: "Faaliyet", to: "/sef/faaliyet", icon: "clipboard", group: "Saha", tab: true },
  { label: "Malzeme", to: "/sef/malzeme", icon: "package", group: "Kaynaklar" },
  { label: "Talepler", to: "/sef/talepler", icon: "inbox", group: "Kaynaklar", tab: true },
  { label: "Stok", to: "/sef/stok", icon: "layers", group: "Kaynaklar" },
  { label: "Belgeler", to: "/sef/belgeler", icon: "file", group: "Kayıt ve güvenlik" },
  {
    label: "İş Güvenliği",
    to: "/sef/isg",
    icon: "shield",
    group: "Kayıt ve güvenlik",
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
    <AppShell roleLabel="Şantiye şefi" accessNote="Bağlı şantiyeleri görür" items={items}>
      <Outlet />
    </AppShell>
  );
}
