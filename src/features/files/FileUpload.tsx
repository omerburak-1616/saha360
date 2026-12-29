import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { FieldFrame } from "../../components/ui/FieldFrame.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import { MAX_FILE_MB, formatFileSize, inspectFile, uploadDocument } from "./api.ts";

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
    <Card icon="upload" title="Belge yükle" description="Seçili şantiyeye fotoğraf veya belge ekleyin">
      <form noValidate className="form-grid" onSubmit={onSubmit}>
        <FieldFrame
          id="belge-dosya"
          label="Dosya"
          required
          wide
          error={error ?? undefined}
          hint={`JPEG, PNG, WebP veya PDF. Üst sınır ${MAX_FILE_MB} MB.`}
        >
          <div className="relative flex min-h-32 flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-field bg-subtle p-card text-center transition-colors focus-within:border-accent hover:border-accent hover:bg-accent-soft has-[[aria-invalid]]:border-danger">
            <Icon name={file ? "file" : "upload"} className="size-8 text-accent" />
            <p className="max-w-full font-semibold break-words">
              {file ? file.name : "Dosyayı buraya bırakın veya seçmek için tıklayın"}
            </p>
            {file ? <p className="text-helper text-muted">{formatFileSize(file.size)}</p> : null}
            <input
              id="belge-dosya"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "belge-dosya-hata" : "belge-dosya-ipucu"}
            disabled={pending}
            className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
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
          </div>
        </FieldFrame>
        <Button type="submit" icon="upload" className="w-full sm:w-auto" disabled={pending || !file}>
          {pending ? "Yükleniyor" : "Yükle"}
        </Button>
      </form>
    </Card>
  );
}
