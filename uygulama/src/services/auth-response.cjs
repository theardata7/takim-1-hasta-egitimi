function authResponseError(status, body) {
  if (status === 429) return "Sunucu istek sınırına ulaştı. Biraz bekleyip yeniden deneyin.";
  if (typeof body?.hata === "string" && body.hata.trim()) return body.hata;
  if (status === 401) return "Oturumunuz sona ermiş olabilir. Lütfen yeniden giriş yapın.";
  if (status === 403) return "Bu işlem için yetkiniz yok.";
  if (status >= 500) return "Sunucu şu anda yanıt veremiyor. Biraz sonra yeniden deneyin.";
  return "Sunucudan geçerli bir yanıt alınamadı.";
}

function isApiEnvelope(body) {
  return body !== null && typeof body === "object" && !Array.isArray(body) && typeof body.basarili === "boolean";
}

module.exports = { authResponseError, isApiEnvelope };
