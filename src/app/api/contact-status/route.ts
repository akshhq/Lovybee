// Runtime-only switch: no credentials or Woo catalogue/checkout dependency on Next.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ enabled: process.env.LB_CONTACT_ENABLED === "yes" }, {
    headers: { "Cache-Control": "private, no-store, max-age=0" },
  });
}
