/**
 * Stateless calendar handoff: echo a client-built .ics with headers that let
 * iOS Safari / installed PWAs open the system Calendar import sheet.
 * Stores nothing — body is not written to disk or a database.
 */

export const dynamic = "force-dynamic";

/** ~2 MiB — enough for ten years of monthly VEVENTs with VALARMs. */
const MAX_ICS_BYTES = 2 * 1024 * 1024;

function calendarResponse(ics: string): Response {
  return new Response(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="event.ics"',
      "Cache-Control": "no-store",
    },
  });
}

function looksLikeIcs(text: string): boolean {
  return (
    text.includes("BEGIN:VCALENDAR") &&
    text.includes("BEGIN:VEVENT") &&
    text.includes("END:VCALENDAR")
  );
}

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export async function POST(request: Request): Promise<Response> {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_ICS_BYTES) {
    return new Response("Calendar payload too large", { status: 413 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  let ics = "";

  if (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  ) {
    const form = await request.formData();
    ics = String(form.get("ics") ?? "");
  } else {
    ics = await request.text();
  }

  ics = ics.trim();
  if (utf8ByteLength(ics) > MAX_ICS_BYTES) {
    return new Response("Calendar payload too large", { status: 413 });
  }
  if (!looksLikeIcs(ics)) {
    return new Response("Invalid calendar payload", { status: 400 });
  }

  return calendarResponse(ics);
}
