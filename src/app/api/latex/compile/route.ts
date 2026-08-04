export const runtime = "nodejs";

export async function POST(request: Request) {
  const compileUrl = process.env.LATEX_COMPILE_URL;
  const compileToken = process.env.LATEX_COMPILE_TOKEN;
  if (!compileUrl) {
    return Response.json(
      { error: "PDF compilation is not configured for this deployment yet." },
      { status: 503 },
    );
  }

  let source: unknown;
  try {
    ({ source } = await request.json());
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (typeof source !== "string" || source.length === 0) {
    return Response.json({ error: "LaTeX source is required." }, { status: 400 });
  }

  if (source.length > 200_000) {
    return Response.json({ error: "LaTeX source is limited to 200 KB." }, { status: 413 });
  }

  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (compileToken) headers.Authorization = `Bearer ${compileToken}`;
    const upstream = await fetch(compileUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ source, content: source, format: "pdf" }),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });

    if (!upstream.ok) {
      return Response.json({ error: "The LaTeX compiler rejected this source." }, { status: 422 });
    }

    const contentType = upstream.headers.get("content-type") || "";
    if (contentType.includes("application/pdf")) {
      const pdf = Buffer.from(await upstream.arrayBuffer()).toString("base64");
      return Response.json({ pdf });
    }

    const result = (await upstream.json()) as { pdf?: string; pdf_url?: string };
    if (result.pdf) return Response.json({ pdf: result.pdf });
    if (!result.pdf_url) return Response.json({ error: "The compiler returned no PDF." }, { status: 502 });

    const pdfResponse = await fetch(result.pdf_url, { cache: "no-store" });
    if (!pdfResponse.ok) return Response.json({ error: "The compiled PDF could not be downloaded." }, { status: 502 });
    const pdf = Buffer.from(await pdfResponse.arrayBuffer()).toString("base64");
    return Response.json({ pdf });
  } catch {
    return Response.json({ error: "The remote LaTeX compiler is unavailable." }, { status: 502 });
  }
}
