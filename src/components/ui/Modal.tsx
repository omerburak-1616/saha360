import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

type ModalProps = {
  open: boolean;
  title: string;
  icon?: IconName;
  tone?: "danger" | "primary";
  footer?: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({
  open,
  title,
  icon,
  tone = "primary",
  footer,
  onClose,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="modal m-auto w-[min(28rem,calc(100vw-32px))] overflow-hidden rounded-card border border-line bg-surface p-0 text-left whitespace-normal text-ink shadow-raised"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex items-start gap-4 p-section">
        {icon ? (
          <span
            className={`flex size-12 shrink-0 items-center justify-center rounded-control ${
              tone === "danger" ? "bg-danger/10 text-danger" : "bg-accent-soft text-accent"
            }`}
          >
            <Icon name={icon} className="size-6" />
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="type-display text-title text-navy">
            {title}
          </h2>
          {children}
        </div>
      </div>
      {footer ? (
        <div className="flex flex-col-reverse gap-3 border-t border-line bg-subtle px-6 py-4 sm:flex-row sm:justify-end">
          {footer}
        </div>
      ) : null}
    </dialog>
  );
}
