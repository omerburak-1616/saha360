import type { ReactNode } from "react";
import { BlueprintArt } from "../../components/layout/BlueprintArt.tsx";
import { Brand } from "../../components/layout/Brand.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import type { IconName } from "../../components/ui/Icon.tsx";

const HIGHLIGHTS: readonly { icon: IconName; title: string; text: string }[] = [
  { icon: "tasks", title: "Görev ve faaliyet", text: "Kim, neyi, ne zamana kadar yapacak" },
  { icon: "layers", title: "Malzeme ve stok", text: "Talep, onay ve her stok hareketi" },
  { icon: "shield", title: "İş güvenliği", text: "Kontrol listesi, tehlike ve olay kaydı" },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh bg-canvas lg:grid-cols-[1.1fr_1fr]">
      <section className="blueprint relative hidden flex-col justify-between gap-10 overflow-hidden p-12 lg:flex">
        <Brand />
        <div className="relative">
          <BlueprintArt className="mb-10 w-full max-w-xl" />
          <p className="type-display max-w-lg text-[2.5rem] leading-[1.12]">
            Şantiyelerin dijital yönetim merkezi
          </p>
          <ul className="mt-8 grid max-w-2xl grid-cols-3 gap-6">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="border-t border-white/20 pt-4">
                <Icon name={item.icon} className="size-6 text-spark" />
                <p className="mt-3 font-semibold">{item.title}</p>
                <p className="mt-1 text-helper text-sidebar-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-helper text-sidebar-muted">Hesaplar yönetici tarafından açılır.</p>
      </section>
      <div className="flex min-w-0 flex-col lg:justify-center">
        <div className="blueprint px-5 py-6 lg:hidden">
          <Brand caption="Şantiyelerin dijital yönetim merkezi" />
        </div>
        <div className="page-enter mx-auto w-full max-w-lg px-4 py-8 sm:px-8">{children}</div>
      </div>
    </main>
  );
}
