import { useSearchParams } from "react-router-dom";

export const ISG_DISCLAIMER =
  "Bu ekran resmî denetim veya yasal uygunluk belgesi değildir.";

export function useIsgFilter(allowed: readonly string[]): {
  status: string;
  setStatus: (value: string) => void;
} {
  const [params, setParams] = useSearchParams();
  const raw = params.get("durum") ?? "";
  const status = allowed.includes(raw) ? raw : "";

  function setStatus(value: string) {
    const next = new URLSearchParams(params);
    if (value === "" || !allowed.includes(value)) {
      next.delete("durum");
    } else {
      next.set("durum", value);
    }
    next.delete("sayfa");
    setParams(next, { replace: true });
  }

  return { status, setStatus };
}
