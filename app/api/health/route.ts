import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export function GET() {
  try {
    getDb().prepare("SELECT 1").get();
    return Response.json({ status: "ok", database: "ok" });
  } catch (error) {
    console.error("Databáze není dostupná:", error);
    return Response.json({ status: "error", database: "error" }, { status: 503 });
  }
}
