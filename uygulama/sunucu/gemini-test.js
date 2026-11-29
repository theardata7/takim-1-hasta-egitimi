require("dotenv").config({
  path: require("path").join(__dirname, ".env"),
});
require("dotenv").config({
  path: require("path").resolve(__dirname, "..", ".env"),
});

const { GoogleGenAI } = require("@google/genai");
const model = process.argv[2] || "gemini-3.8-flash";

async function testEt() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY bulunamadı. sunucu/.env dosyasını oluştur."
    );
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const yanit = await ai.interactions.create({
    model,
    input: "Türkçe olarak yalnızca 'Gemini bağlantısı başarılı' yaz.",
  }, {
    timeout_ms: 30_000,
    retries: { strategy: "none" },
  });

  if (!yanit.output_text?.trim()) {
    throw new Error("Gemini boş yanıt döndürdü.");
  }

  console.log(`${model}: ${yanit.output_text.trim()}`);
}

testEt().catch((hata) => {
  console.error("Gemini bağlantı testi başarısız:", {
    status: hata?.status || hata?.statusCode || "bilinmiyor",
    message: hata instanceof Error ? hata.message : String(hata),
  });
  process.exitCode = 1;
});
