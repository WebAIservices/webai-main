import { NextResponse } from "next/server";
import { apiRaw, ApiRequestError } from "@/lib/api/server";

/**
 * Authorised CSV export of the leads the member can see (respects filters).
 * The API builds the file; this route streams it back under the dashboard's
 * origin so the browser download carries the user's session.
 */
export async function GET(request: Request) {
  const query = Object.fromEntries(new URL(request.url).searchParams.entries());
  try {
    const res = await apiRaw("/v1/leads/export.csv", { query });
    if (res.status === 401) return NextResponse.redirect(new URL("/login", request.url));
    if (res.status === 403) return new NextResponse("Forbidden", { status: 403 });
    if (!res.ok) return new NextResponse("Export failed", { status: 500 });
    return new NextResponse(res.body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": res.headers.get("content-disposition") ?? 'attachment; filename="leads.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (!(error instanceof ApiRequestError)) console.error("[leads/export]", error);
    return new NextResponse("Export failed", { status: 502 });
  }
}
