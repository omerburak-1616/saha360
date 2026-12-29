import { Link } from "react-router-dom";
import { Icon } from "../../components/ui/Icon.tsx";
import type { IconName } from "../../components/ui/Icon.tsx";
import { AuthLayout } from "../auth/AuthLayout.tsx";

const PANELS: readonly { to: string; icon: IconName; title: string; text: string }[] = [
  {
    to: "/admin",
    icon: "grid",
    title: "Admin paneli",
    text: "Tüm şantiyeler, hesaplar, gelir-gider ve grafikler",
  },
  {
    to: "/sef",
    icon: "building",
    title: "Şef paneli",
    text: "Bağlı şantiyede görev, faaliyet, malzeme ve stok",
  },
  {
    to: "/calisan",
    icon: "tasks",
    title: "Çalışan paneli",
    text: "Görevleriniz, duyurular ve malzeme talepleri",
  },
];

export function HomePage() {
  return (
    <AuthLayout>
      <h1 className="type-display text-heading text-navy">Saha360’a hoş geldiniz</h1>
      <p className="mt-2 text-body text-muted">
        Panelinizi seçin. Giriş yaptıktan sonra rolünüze ait ekran açılır.
      </p>
      <ul className="mt-6 flex flex-col gap-3">
        {PANELS.map((panel) => (
          <li key={panel.to}>
            <Link
              to={panel.to}
              className="group flex items-center gap-4 rounded-card border border-line bg-surface p-card shadow-card transition duration-150 hover:-translate-y-0.5 hover:border-accent hover:shadow-raised"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent transition-colors group-hover:bg-accent group-hover:text-on-accent">
                <Icon name={panel.icon} className="size-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="type-display block text-title text-navy">{panel.title}</span>
                <span className="block text-helper text-muted">{panel.text}</span>
              </span>
              <Icon
                name="arrowRight"
                className="size-5 text-field transition duration-150 group-hover:translate-x-1 group-hover:text-accent"
              />
            </Link>
          </li>
        ))}
      </ul>
    </AuthLayout>
  );
}
