import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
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
      <form noValidate className="flex max-w-xl flex-col gap-4" onSubmit={onSubmit}>
        <div className="flex flex-col gap-2">
          <label htmlFor="belge-dosya" className="text-body font-semibold">
            Dosya
            <span className="font-normal text-muted"> (zorunlu)</span>
          </label>
          <input
            id="belge-dosya"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "belge-dosya-hata" : "belge-dosya-ipucu"}
            disabled={pending}
            className="w-full text-body"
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
          {error ? (
            <p id="belge-dosya-hata" className="text-helper text-danger">
              {error}
            </p>
          ) : (
            <p id="belge-dosya-ipucu" className="text-helper text-muted">
              JPEG, PNG, WebP veya PDF. Üst sınır 5 MB.
            </p>
          )}
        </div>
        <Button type="submit" className="w-full sm:w-auto" disabled={pending || !file}>
          {pending ? "Yükleniyor" : "Yükle"}
        </Button>
      </form>
    </Card>
  );
}
