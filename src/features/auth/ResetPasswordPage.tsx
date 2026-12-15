import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { updatePassword } from "./api.ts";
import { shellPath, useSession } from "./session-state.ts";
import { AuthLoading } from "./session.tsx";

export function ResetPasswordPage() {
  const { status, profile, recovery, finishRecovery } = useSession();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (status === "loading") {
    return <AuthLoading />;
  }
  if (!recovery && profile) {
    return <Navigate to={shellPath(profile.role)} replace />;
  }
  if (!recovery) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-canvas px-4 py-6">
        <div className="w-full max-w-md">
          <h1 className="mb-6 text-heading font-semibold">Saha360</h1>
          <Card title="Yeni parola">
            <p className="text-body">
              Parola sıfırlama bağlantısı geçersiz. Giriş sayfasından yeni bağlantı
              isteyin.
            </p>
            <Link to="/giris" className="mt-6 inline-block text-body text-ink">
              Giriş sayfası
            </Link>
          </Card>
        </div>
      </main>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const nextPasswordError =
      password.length < 6 ? "Parola en az 6 karakter olmalıdır." : null;
    const nextConfirmError = password !== confirm ? "Parolalar aynı değil." : null;
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);
    if (nextPasswordError || nextConfirmError) {
      return;
    }
    setPending(true);
    try {
      await updatePassword(password);
      finishRecovery();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Parola güncellenemedi.");
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-canvas px-4 py-6">
      <div className="w-full max-w-md">
        <h1 className="mb-6 text-heading font-semibold">Saha360</h1>
        <Card title="Yeni parola">
          <form className="flex flex-col gap-6" noValidate onSubmit={onSubmit}>
            <TextField
              id="yeni-parola"
              label="Yeni parola"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              error={passwordError ?? undefined}
              onChange={(event) => {
                setPassword(event.target.value);
                setPasswordError(null);
              }}
            />
            <TextField
              id="yeni-parola-tekrar"
              label="Yeni parola tekrar"
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              error={confirmError ?? undefined}
              onChange={(event) => {
                setConfirm(event.target.value);
                setConfirmError(null);
              }}
            />
            {formError ? (
              <p role="alert" className="text-helper text-danger">
                {formError}
              </p>
            ) : null}
            <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
              {pending ? "Kaydediliyor" : "Parolayı kaydet"}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
