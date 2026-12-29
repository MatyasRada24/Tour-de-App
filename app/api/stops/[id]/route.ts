import { deleteStop, getStop, INVALID_NAME_MESSAGE, readStopName, updateStop } from "@/lib/stops";

type Context = { params: Promise<{ id: string }> };

const notFound = () => Response.json({ error: "Zastávka neexistuje." }, { status: 404 });

/** Vrátí číselné id z adresy. Neplatné id nahradí nulou, kterou databáze nikdy nepřidělí. */
async function readId({ params }: Context): Promise<number> {
  const id = Number((await params).id);
  return Number.isSafeInteger(id) && id > 0 ? id : 0;
}

export async function GET(_request: Request, context: Context) {
  const stop = getStop(await readId(context));
  return stop ? Response.json(stop) : notFound();
}

export async function PUT(request: Request, context: Context) {
  const name = await readStopName(request);
  if (name === null) return Response.json({ error: INVALID_NAME_MESSAGE }, { status: 400 });

  const stop = updateStop(await readId(context), name);
  return stop ? Response.json(stop) : notFound();
}

export async function DELETE(_request: Request, context: Context) {
  return deleteStop(await readId(context)) ? new Response(null, { status: 204 }) : notFound();
}
