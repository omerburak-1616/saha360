import type { ReactNode } from "react";
import { Brand } from "../../components/layout/Brand.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import type { IconName } from "../../components/ui/Icon.tsx";

const HIGHLIGHTS: readonly { icon: IconName; text: string }[] = [
  { icon: "tasks", text: "Görev ve günlük faaliyet takibi" },
  { icon: "layers", text: "Malzeme, talep ve stok hareketleri" },
  { icon: "shield", text: "İş güvenliği kayıtları" },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh bg-canvas lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-sidebar p-12 text-sidebar-ink lg:flex">
        <Brand />
        <div>
          <p className="max-w-md text-[2rem] leading-10 font-semibold">
            Şantiyelerin dijital yönetim merkezi
          </p>
          <ul className="mt-8 flex flex-col gap-4">
            {HIGHLIGHTS.map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-sidebar-muted">
                <Icon name={item.icon} className="size-6" />
                {item.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-helper text-sidebar-muted">Hesaplar yönetici tarafından açılır.</p>
      </section>
      <div className="flex items-center justify-center px-4 py-8">
        <div className="page-enter w-full max-w-md">
          <div className="mb-6 text-navy lg:hidden">
            <Brand />
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}
