import { CANONICAL_HOST, SITE_URL } from "./brand";
import { SITE_NAVIGATION_ITEMS } from "../seo";

export interface IndexNowResult {
  submittedUrls: string[];
  status: number;
  ok: boolean;
  message: string;
}

export function getCorePillarUrls(): string[] {
  return [
    SITE_URL,
    ...SITE_NAVIGATION_ITEMS.map((item) => `${SITE_URL}${item.href}`),
  ];
}

/**
 * Mengirim daftar URL kanonis ke protokol IndexNow (Bing, Yandex, Seznam, Naver).
 * Wajib menggunakan `SITE_URL` dari `lib/seo/brand.ts`.
 */
export async function submitIndexNowUrls(
  rawPathsOrUrls?: string[]
): Promise<IndexNowResult> {
  const apiKey = (process.env.INDEXNOW_KEY || "").trim();
  const urls =
    rawPathsOrUrls && rawPathsOrUrls.length > 0
      ? rawPathsOrUrls.map((u) =>
          u.startsWith("http")
            ? u
            : `${SITE_URL}${u.startsWith("/") ? u : `/${u}`}`
        )
      : getCorePillarUrls();

  if (!apiKey) {
    return {
      submittedUrls: urls,
      status: 200,
      ok: false,
      message:
        "INDEXNOW_KEY belum diset di environment (.env). Daftar URL siap dikirim setelah INDEXNOW_KEY dan file verifikasi public/<key>.txt ditambahkan.",
    };
  }

  const keyLocation = `${SITE_URL}/${apiKey}.txt`;
  const payload = {
    host: CANONICAL_HOST,
    key: apiKey,
    keyLocation,
    urlList: urls,
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  return {
    submittedUrls: urls,
    status: res.status,
    ok: res.ok,
    message: res.ok
      ? `Berhasil mengirim ${urls.length} URL ke IndexNow.`
      : `IndexNow merespons HTTP ${res.status}.`,
  };
}
