import { createStop, INVALID_NAME_MESSAGE, listStops, readStopName } from "@/lib/stops";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(listStops());
}

export async function POST(request: Request) {
  const name = await readStopName(request);
  if (name === null) return Response.json({ error: INVALID_NAME_MESSAGE }, { status: 400 });

  return Response.json(createStop(name), { status: 201 });
}
