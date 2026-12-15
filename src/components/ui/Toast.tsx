type ToastTone = "neutral" | "success" | "danger";

type ToastProps = {
  message: string;
  tone?: ToastTone;
  onClose?: () => void;
};

const toneClass: Record<ToastTone, string> = {
  neutral: "border-ink/15",
  success: "border-success",
  danger: "border-danger",
};

export function Toast({ message, tone = "neutral", onClose }: ToastProps) {
  return (
    <div
      role="status"
      className={`flex items-start justify-between gap-4 rounded-card border bg-surface px-4 py-4 ${toneClass[tone]}`}
    >
      <p className="text-body">{message}</p>
      {onClose ? (
        <button type="button" onClick={onClose} className="shrink-0 text-helper font-semibold">
          Kapat
        </button>
      ) : null}
    </div>
  );
}
