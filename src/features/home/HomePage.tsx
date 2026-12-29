import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button.tsx";
import { AuthLayout } from "../auth/AuthLayout.tsx";

export function HomePage() {
  const navigate = useNavigate();

  return (
    <AuthLayout>
      <h1 className="text-heading font-semibold text-navy">Saha360’a hoş geldiniz</h1>
      <p className="mt-2 text-body text-muted">
        Panelinizi seçin. Giriş yaptıktan sonra rolünüze ait ekran açılır.
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Button icon="grid" onClick={() => navigate("/admin")}>
          Admin paneli
        </Button>
        <Button variant="secondary" icon="building" onClick={() => navigate("/sef")}>
          Şef paneli
        </Button>
        <Button variant="secondary" icon="tasks" onClick={() => navigate("/calisan")}>
          Çalışan paneli
        </Button>
      </div>
    </AuthLayout>
  );
}
