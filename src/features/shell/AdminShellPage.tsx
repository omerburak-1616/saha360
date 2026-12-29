import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell.tsx";
import type { ShellNavItem } from "../../components/layout/ShellNav.tsx";

const items: readonly ShellNavItem[] = [
  { label: "Özet", to: "/admin", icon: "grid", group: "Genel bakış", tab: true, end: true },
  { label: "Şantiyeler", to: "/admin/santiyeler", icon: "building", group: "Genel bakış", tab: true },
  { label: "Personel", to: "/admin/personel", icon: "users", group: "Genel bakış" },
  { label: "Duyurular", to: "/admin/duyurular", icon: "megaphone", group: "Saha" },
  { label: "Görevler", to: "/admin/gorevler", icon: "tasks", group: "Saha", tab: true },
  { label: "Faaliyet", to: "/admin/faaliyet", icon: "clipboard", group: "Saha" },
  { label: "Malzeme", to: "/admin/malzeme", icon: "package", group: "Kaynaklar" },
  { label: "Talepler", to: "/admin/talepler", icon: "inbox", group: "Kaynaklar", tab: true },
  { label: "Stok", to: "/admin/stok", icon: "layers", group: "Kaynaklar" },
  { label: "Gelir-Gider", to: "/admin/finans", icon: "wallet", group: "Kaynaklar" },
  { label: "Belgeler", to: "/admin/belgeler", icon: "file", group: "Kayıt ve güvenlik" },
  {
    label: "İş Güvenliği",
    to: "/admin/isg",
    icon: "shield",
    group: "Kayıt ve güvenlik",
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
    <AppShell roleLabel="Admin" accessNote="Tüm şantiyeleri görür" items={items}>
      <Outlet />
    </AppShell>
  );
}
