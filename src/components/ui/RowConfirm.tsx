import { useState } from "react";
import { Button } from "./Button.tsx";
import type { IconName } from "./Icon.tsx";
import { Modal } from "./Modal.tsx";

type RowConfirmProps = {
  question: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
  tone?: "danger" | "primary";
  icon?: IconName;
};

export function RowConfirm({
  question,
  confirmLabel,
  pending,
  onConfirm,
  tone = "danger",
  icon = "trash",
}: RowConfirmProps) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Button
        size="sm"
        icon={icon}
        variant={tone === "danger" ? "dangerOutline" : "primary"}
        disabled={pending}
        onClick={() => setAsking(true)}
      >
        {confirmLabel}
      </Button>
      <Modal
        open={asking}
        title="Emin misiniz?"
        icon={icon}
        tone={tone}
        onClose={() => setAsking(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAsking(false)}>
              Vazgeç
            </Button>
            <Button
              variant={tone}
              disabled={pending}
              onClick={() => {
                setAsking(false);
                onConfirm();
              }}
            >
              {confirmLabel}
            </Button>
          </>
        }
      >
        <p className="mt-1 text-body break-words text-muted">{question}</p>
      </Modal>
    </>
  );
}
