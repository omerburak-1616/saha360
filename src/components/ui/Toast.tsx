import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon.tsx";

type ToastTone = "neutral" | "success" | "danger";

type ToastProps = {
  message: string;
  tone?: ToastTone;
  onClose?: () => void;
};

const VISIBLE_MS = 6000;
const LEAVE_MS = 160;

const toneClass: Record<ToastTone, string> = {
  neutral: "bg-accent text-on-accent",
  success: "bg-success text-on-accent",
  danger: "bg-danger text-on-accent",
};

export function Toast(props: ToastProps) {
  const region = document.getElementById("bildirimler");
  // Anahtar, yeni mesajda süreyi ve giriş hareketini baştan başlatır.
  const body = <ToastBody key={props.message} {...props} />;
  return region ? createPortal(body, region) : body;
}

function ToastBody({ message, tone = "neutral", onClose }: ToastProps) {
  const [leaving, setLeaving] = useState(false);
  const [held, setHeld] = useState(false);
  const closeRef = useRef(onClose);
  const closable = onClose !== undefined;

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  // Hata, kullanıcı kapatana kadar kalır.
  useEffect(() => {
    if (!closable || held || leaving || tone === "danger") {
      return;
    }
    const timer = window.setTimeout(() => setLeaving(true), VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [closable, held, leaving, tone]);

  useEffect(() => {
    if (!leaving) {
      return;
    }
    const timer = window.setTimeout(() => closeRef.current?.(), LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      data-leaving={leaving}
      className="toast flex items-start gap-3 rounded-card border border-line bg-surface p-3 text-ink shadow-raised"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <span className={`flex size-8 shrink-0 items-center justify-center rounded-control ${toneClass[tone]}`}>
        <Icon
          name={tone === "success" ? "check" : tone === "danger" ? "alert" : "info"}
          className={tone === "success" ? "toast-check size-5" : "size-5"}
        />
      </span>
      <p className="min-w-0 flex-1 py-1 text-body break-words">{message}</p>
      {onClose ? (
        <button
          type="button"
          aria-label="Bildirimi kapat"
          onClick={() => setLeaving(true)}
          className="-m-1 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-canvas hover:text-ink"
        >
          <Icon name="close" />
        </button>
      ) : null}
    </div>
  );
}
