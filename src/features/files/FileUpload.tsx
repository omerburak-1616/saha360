import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { FieldFrame } from "../../components/ui/FieldFrame.tsx";
import { inspectFile, uploadDocument } from "./api.ts";

type FileUploadProps = {
  siteId: string;
  uploadedBy: string;
  onUploaded: () => void;
};

export function FileUpload({ siteId, uploadedBy, onUploaded }: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function onPick(next: File | null) {
    if (!next) {
      setFile(null);
      return;
    }
    const checked = inspectFile(next);
    if (!checked.ok) {
      setFile(null);
      setError(checked.message);
      return;
    }
    setError(null);
    setFile(next);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || pending) {
      return;
    }
    const checked = inspectFile(file);
    if (!checked.ok) {
      setError(checked.message);
      setFile(null);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await uploadDocument(file, siteId, uploadedBy);
      setFile(null);
      const input = document.getElementById("belge-dosya");
      if (input instanceof HTMLInputElement) {
        input.value = "";
      }
      onUploaded();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Dosya yüklenemedi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card title="Belge yükle">
      <form noValidate className="form-grid" onSubmit={onSubmit}>
        <FieldFrame
          id="belge-dosya"
          label="Dosya"
          required
          error={error ?? undefined}
          hint="JPEG, PNG, WebP veya PDF. Üst sınır 5 MB."
        >
          <input
            id="belge-dosya"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "belge-dosya-hata" : "belge-dosya-ipucu"}
            disabled={pending}
            className="control file:mr-3 file:cursor-pointer file:rounded-card file:border-0 file:bg-accent-soft file:px-3 file:py-1 file:font-semibold file:text-accent"
            onChange={(event) => {
              const next = event.target.files?.[0] ?? null;
              if (next) {
                const checked = inspectFile(next);
                if (!checked.ok) {
                  event.target.value = "";
                  onPick(null);
                  setError(checked.message);
                  return;
                }
              }
              onPick(next);
            }}
          />
        </FieldFrame>
        <Button type="submit" className="w-full sm:w-auto" disabled={pending || !file}>
          {pending ? "Yükleniyor" : "Yükle"}
        </Button>
      </form>
    </Card>
  );
}
