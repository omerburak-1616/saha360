import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { requestPasswordReset, signIn } from "./api.ts";
import { shellPath, useSession } from "./session-state.ts";
import { AuthLoading } from "./session.tsx";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type AuthView = "giris" | "sifirlama";

export function LoginPage() {
  const { status, profile, recovery, notice, clearNotice } = useSession();
  const [view, setView] = useState<AuthView>("giris");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (status === "loading") {
    return <AuthLoading />;
  }
  if (recovery) {
    return <Navigate to="/sifre-yenile" replace />;
  }
  if (profile) {
    return <Navigate to={shellPath(profile.role)} replace />;
  }

  function validateEmail(): string | null {
    const value = email.trim();
    if (value === "") {
      return "E-posta zorunludur.";
    }
    if (!EMAIL_PATTERN.test(value)) {
      return "Geçerli bir e-posta yazın.";
    }
    return null;
  }

  async function onLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearNotice();
    setFormError(null);
    setFormNotice(null);
    const nextEmailError = validateEmail();
    const nextPasswordError = password === "" ? "Parola zorunludur." : null;
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) {
      return;
    }
    setPending(true);
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "E-posta veya parola hatalı.",
      );
      setPending(false);
    }
  }

  async function onResetRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearNotice();
    setFormError(null);
    setFormNotice(null);
    const nextEmailError = validateEmail();
    setEmailError(nextEmailError);
    setPasswordError(null);
    if (nextEmailError) {
      return;
    }
    setPending(true);
    try {
      await requestPasswordReset(email.trim());
      setFormNotice(
        "Parola sıfırlama bağlantısı e-posta adresinize gönderildi.",
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Sıfırlama bağlantısı gönderilemedi.",
      );
    } finally {
      setPending(false);
    }
  }

  const banner = formError ?? notice;

  return (
    <main className="flex min-h-svh items-center justify-center bg-canvas px-4 py-6">
      <div className="w-full max-w-md">
        <h1 className="mb-6 text-heading font-semibold">Saha360</h1>
        <Card title={view === "giris" ? "Giriş" : "Parola sıfırlama"}>
          {view === "giris" ? (
            <form className="flex flex-col gap-6" noValidate onSubmit={onLogin}>
              <TextField
                id="eposta"
                label="E-posta"
                type="email"
                autoComplete="username"
                required
                value={email}
                error={emailError ?? undefined}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError(null);
                }}
              />
              <TextField
                id="parola"
                label="Parola"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                error={passwordError ?? undefined}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setPasswordError(null);
                }}
              />
              {banner ? (
                <p role="alert" className="text-helper text-danger">
                  {banner}
                </p>
              ) : null}
              <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
                {pending ? "Giriş yapılıyor" : "Giriş yap"}
              </Button>
              <button
                type="button"
                className="self-start text-helper text-muted"
                onClick={() => {
                  setView("sifirlama");
                  setPassword("");
                  setPasswordError(null);
                  setFormError(null);
                  setFormNotice(null);
                  clearNotice();
                }}
              >
                Parolamı unuttum
              </button>
            </form>
          ) : (
            <form
              className="flex flex-col gap-6"
              noValidate
              onSubmit={onResetRequest}
            >
              <TextField
                id="sifirlama-eposta"
                label="E-posta"
                type="email"
                autoComplete="username"
                required
                value={email}
                error={emailError ?? undefined}
                hint="Bağlantı bu adrese gönderilir."
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError(null);
                }}
              />
              {banner ? (
                <p role="alert" className="text-helper text-danger">
                  {banner}
                </p>
              ) : null}
              {formNotice ? (
                <p role="status" className="text-helper text-success">
                  {formNotice}
                </p>
              ) : null}
              <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
                {pending ? "Gönderiliyor" : "Sıfırlama bağlantısı gönder"}
              </Button>
              <button
                type="button"
                className="self-start text-helper text-muted"
                onClick={() => {
                  setView("giris");
                  setFormError(null);
                  setFormNotice(null);
                }}
              >
                Girişe dön
              </button>
            </form>
          )}
        </Card>
        <p className="mt-6 text-helper text-muted">
          Hesap oluşturma kapalıdır.{" "}
          <Link to="/" className="text-ink">
            Ana sayfa
          </Link>
        </p>
      </div>
    </main>
  );
}
