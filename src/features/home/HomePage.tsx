import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button.tsx";

export function HomePage() {
  const navigate = useNavigate();

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-[1120px] flex-col justify-center gap-section px-4">
      <header>
        <h1 className="text-heading font-semibold">Saha360</h1>
        <p className="mt-2 text-body text-muted">
          Giriş yapan kişi rolüne göre şantiye, personel ve duyuru ekranına gider.
        </p>
      </header>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Button className="w-full sm:w-auto" onClick={() => navigate("/admin")}>
          Admin kabuğu
        </Button>
        <Button
          variant="secondary"
          className="w-full sm:w-auto"
          onClick={() => navigate("/sef")}
        >
          Şef kabuğu
        </Button>
        <Button
          variant="secondary"
          className="w-full sm:w-auto"
          onClick={() => navigate("/calisan")}
        >
          Çalışan kabuğu
        </Button>
      </div>
    </main>
  );
}
