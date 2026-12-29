import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { updatePassword } from "./api.ts";
import { AuthLayout } from "./AuthLayout.tsx";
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
      <AuthLayout>
          <h1 className="type-display mb-6 text-heading text-navy">Hesabınıza erişin</h1>
          <Card icon="lock" title="Yeni parola">
            <p className="text-body">
              Parola sıfırlama bağlantısı geçersiz. Giriş sayfasından yeni bağlantı
              isteyin.
            </p>
            <Link to="/giris" className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent hover:underline">
              Giriş sayfası
            </Link>
          </Card>
        </AuthLayout>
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
    <AuthLayout>
        <h1 className="type-display mb-6 text-heading text-navy">Hesabınıza erişin</h1>
        <Card icon="lock" title="Yeni parola">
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
              <Alert>{formError}</Alert>
            ) : null}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Kaydediliyor" : "Parolayı kaydet"}
            </Button>
          </form>
        </Card>
      </AuthLayout>
  );
}
