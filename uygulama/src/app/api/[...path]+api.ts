type RouteParams = { path: string[] };

const FORWARDED_REQUEST_HEADERS = [
  "authorization",
  "content-type",
  "cookie",
  "origin",
  "x-auth-transport",
] as const;
const FORWARDED_RESPONSE_HEADERS = [
  "content-type",
  "ratelimit-limit",
  "ratelimit-remaining",
  "retry-after",
  "set-cookie",
] as const;

async function forward(
  request: Request,
  { path }: RouteParams
): Promise<Response> {
  const configuredOrigin = process.env.API_SERVER_URL?.trim().replace(/\/+$/, "");
  if (!configuredOrigin) {
    return Response.json(
      {
        basarili: false,
        hata: "Hesap ve içerik API sunucusu production ortamında yapılandırılmamış.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  let upstream: URL;
  try {
    upstream = new URL(configuredOrigin);
  } catch {
    return Response.json(
      { basarili: false, hata: "API sunucusu adresi geçersiz." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  if (
    !["http:", "https:"].includes(upstream.protocol) ||
    (process.env.NODE_ENV === "production" && upstream.protocol !== "https:")
  ) {
    return Response.json(
      { basarili: false, hata: "Production API adresi HTTPS olmalı." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const incomingUrl = new URL(request.url);
  const encodedPath = path.map((segment) => encodeURIComponent(segment)).join("/");
  upstream.pathname = `/api/${encodedPath}`;
  upstream.search = incomingUrl.search;

  if (Number(request.headers.get("content-length") || 0) > 50 * 1024) {
    return Response.json(
      { basarili: false, hata: "İstek çok büyük." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  let body: ArrayBuffer | undefined;
  if (!["GET", "HEAD"].includes(request.method)) {
    body = await request.arrayBuffer();
    if (body.byteLength > 50 * 1024) {
      return Response.json(
        { basarili: false, hata: "İstek çok büyük." },
        { status: 413, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  try {
    const response = await fetch(upstream.toString(), {
      method: request.method,
      headers,
      body,
      signal: AbortSignal.timeout(10_000),
      redirect: "manual",
    });
    const responseHeaders = new Headers({ "Cache-Control": "no-store" });
    for (const name of FORWARDED_RESPONSE_HEADERS) {
      const value = response.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    return new Response(response.body, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      {
        basarili: false,
        hata: "API sunucusuna ulaşılamıyor. Lütfen daha sonra tekrar deneyin.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export function GET(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function HEAD(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function POST(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function PUT(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function PATCH(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function DELETE(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function OPTIONS(request: Request, params: RouteParams) {
  return forward(request, params);
}
