
import { GoogleGenAI } from "@google/genai";
import { SKILL } from "../../ai/skill";
import veri from "../../data/veri.json";

const MODEL = "gemini-3.8-flash";
const YEDEK_MODEL = "gemini-3.5-flash-lite";

type GecmisMesaji = {
  rol: "kullanici" | "asistan";
  metin: string;
};

function kayitMi(deger: unknown): deger is Record<string, unknown> {
  return typeof deger === "object" && deger !== null && !Array.isArray(deger);
}

function gecmisiTemizle(gecmis: unknown): GecmisMesaji[] {
  if (!Array.isArray(gecmis)) return [];

  return gecmis
    .slice(-10)
    .flatMap((mesaj): GecmisMesaji[] => {
      if (!kayitMi(mesaj)) return [];

      const { rol, metin } = mesaj;
      if (
        (rol !== "kullanici" && rol !== "asistan") ||
        typeof metin !== "string" ||
        metin.length > 2000
      ) {
        return [];
      }

      return [{ rol, metin }];
    });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { basarili: false, hata: "İstek gövdesi geçerli JSON olmalı." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { basarili: false, hata: "Geçersiz istek." },
      { status: 400 }
    );
  }

  const istek = body as Record<string, unknown>;
  const soru =
    typeof istek.soru === "string" ? istek.soru : istek.mesaj;

  if (
    typeof soru !== "string" ||
    !soru.trim() ||
    soru.length > 2000
  ) {
    return Response.json(
      {
        basarili: false,
        hata: "Geçerli, boş olmayan ve 2000 karakteri aşmayan bir soru gönder.",
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { basarili: false, hata: "GEMINI_API_KEY sunucu ortamında tanımlı değil." },
      { status: 503 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const gecmis = gecmisiTemizle(istek.gecmis)
      .map(
        ({ rol, metin }) =>
          `${rol === "kullanici" ? "Kullanıcı" : "Asistan"}: ${metin}`
      )
      .join("\n");

    const input = `
        GÖREV VE KURALLAR:
        ${SKILL}

        EĞİTİM KARTLARI:
        ${JSON.stringify(veri)}

        ÖNCEKİ KONUŞMA:
        ${gecmis}

        KULLANICININ SORUSU:
        ${soru.trim()}
      `;
    const secenekler = {
      timeout_ms: 30_000,
      retries: { strategy: "none" },
    } as const;
    let kullanilanModel = MODEL;
    let interaction;

    try {
      interaction = await ai.interactions.create(
        { model: MODEL, input },
        secenekler
      );
    } catch (error) {
      const durum =
        error && typeof error === "object" && "status" in error
          ? Number(error.status)
          : 0;
      const mesaj =
        error instanceof Error ? error.message : String(error);
      const geciciHata =
        durum === 503 || /timed out|timeout/i.test(mesaj);

      if (!geciciHata) throw error;

      console.warn("Gemini ana modeli geçici olarak kullanılamıyor:", {
        model: MODEL,
        status: durum || "zaman aşımı",
      });
      kullanilanModel = YEDEK_MODEL;
      interaction = await ai.interactions.create(
        { model: YEDEK_MODEL, input },
        secenekler
      );
    }

    const cevap = interaction.output_text?.trim();
    if (!cevap) {
      return Response.json(
        { basarili: false, hata: "Gemini boş yanıt döndürdü." },
        { status: 502 }
      );
    }

    return Response.json({
      basarili: true,
      cevap,
      model: kullanilanModel,
      ...(kullanilanModel !== MODEL && {
        uyari:
          "Gemini 3.8 geçici olarak yoğun olduğu için bu yanıt Gemini Flash-Lite ile oluşturuldu.",
      }),
    });
  } catch (error) {
    const status =
      error && typeof error === "object" && "status" in error
        ? Number(error.status)
        : 0;
    const mesaj =
      error instanceof Error ? error.message : String(error);
    const zamanAsimi = /timed out|timeout/i.test(mesaj);
    console.error("Gemini API hata detayı:", {
      name: error instanceof Error ? error.name : "Bilinmeyen",
      status: Number.isFinite(status) ? status : "bilinmiyor",
      message: mesaj,
    });

    const hizmetYogun = status === 503;
    return Response.json(
      {
        basarili: false,
        hata:
          status === 429
            ? "Gemini kullanım kotası doldu (429). Google AI Studio kotanı kontrol et."
            : status === 401 || status === 403
              ? "Gemini API anahtarı geçersiz veya yetkisiz (401/403)."
              : hizmetYogun
                ? "Gemini şu anda yoğun. Bir dakika bekleyip tekrar dene."
                : zamanAsimi
                  ? "Gemini isteği zaman aşımına uğradı. Bir dakika bekleyip tekrar dene."
                  : "Gemini yanıt veremedi. Sunucu konsolundaki hata ayrıntısını kontrol et.",
      },
      {
        status:
          status === 429
            ? 429
            : status === 401 || status === 403 || hizmetYogun
              ? 503
              : zamanAsimi
                ? 504
              : 502,
      }
    );
  }
}
