const NETWORK_MARKERS = [
  "Failed to fetch",
  "NetworkError",
  "Load failed",
  "Network request failed",
];

export function userError(
  error: { code?: string; message?: string },
  fallback: string,
  uniqueMessage = "Bu kayıt zaten var.",
): Error {
  if (import.meta.env.DEV) {
    console.warn(fallback);
  }
  const message = error.message ?? "";
  if (NETWORK_MARKERS.some((part) => message.includes(part))) {
    return new Error("İşlem tamamlanamadı. Bağlantınızı kontrol edin.");
  }
  if (
    message.includes("row-level security") ||
    message.includes("permission denied")
  ) {
    return new Error("Bu işlem için yetkiniz yok.");
  }
  switch (error.code) {
    case "42501":
    case "PGRST301":
      return new Error("Bu işlem için yetkiniz yok.");
    case "23505":
      return new Error(uniqueMessage);
    case "23503":
    case "PGRST116":
      return new Error("Kayıt bulunamadı.");
    case "23514":
      return new Error("Bilgiler beklenen aralıkta değil.");
    default:
      return new Error(fallback);
  }
}
