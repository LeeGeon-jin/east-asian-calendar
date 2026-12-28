/**
 * Stateless one-time calendar import for iOS Safari / home-screen PWA.
 * Decodes compact event fields from `?p=`, regenerates the .ics with
 * `exportEventForSystemImport`, and returns it inline. Stores nothing.
 */

import { exportEventForSystemImport } from "@/lib/ics/export";
import {
  decodeSystemImportPayload,
  payloadToIcsEventInput,
} from "@/lib/ics/system-import-link";

export const dynamic = "force-dynamic";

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

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const encoded = searchParams.get("p");
  if (!encoded) {
    return new Response("Missing calendar import payload", { status: 400 });
  }

  try {
    const payload = decodeSystemImportPayload(encoded);
    const { event, system, reminderText } = payloadToIcsEventInput(payload);
    const ics = exportEventForSystemImport(event, system, {
      years: 10,
      reminderText,
    });
    return calendarResponse(ics);
  } catch {
    return new Response("Invalid calendar import payload", { status: 400 });
  }
}
