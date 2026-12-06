require("dotenv").config({
  path: require("path").join(__dirname, ".env"),
});

const { createChatService } = require("../src/ai/chat-service.cjs");

async function main() {
  const service = createChatService();
  if (!service.isConfigured()) {
    throw new Error(
      "GROQ_API_KEY eksik. Önce sunucu/.env dosyasına ücretsiz Groq anahtarını ekleyin."
    );
  }

  const result = await service.answer({
    mesaj: "Uygulamadaki El Hijyeni kartına göre el yıkarken ne kadar süre ovalamalıyım?",
  });
  if (result.status !== 200 || !result.body.basarili) {
    throw new Error(result.body.hata || `Groq isteği başarısız: ${result.status}`);
  }

  console.log(`Model: ${result.body.model}`);
  console.log(`Yanıt: ${result.body.cevap}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
