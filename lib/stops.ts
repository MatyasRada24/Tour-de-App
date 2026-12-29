import { getDb } from "./db";

export type Stop = { id: number; name: string };

const MAX_NAME_LENGTH = 100;

export function listStops(): Stop[] {
  return getDb().prepare("SELECT id, name FROM stops ORDER BY id").all() as Stop[];
}

export function getStop(id: number): Stop | undefined {
  return getDb().prepare("SELECT id, name FROM stops WHERE id = ?").get(id) as Stop | undefined;
}

export function createStop(name: string): Stop {
  return getDb()
    .prepare("INSERT INTO stops (name) VALUES (?) RETURNING id, name")
    .get(name) as Stop;
}

export function updateStop(id: number, name: string): Stop | undefined {
  return getDb()
    .prepare("UPDATE stops SET name = ? WHERE id = ? RETURNING id, name")
    .get(name, id) as Stop | undefined;
}

export function deleteStop(id: number): boolean {
  return getDb().prepare("DELETE FROM stops WHERE id = ?").run(id).changes > 0;
}

/** Přečte z těla požadavku platný název zastávky, jinak vrátí null. */
export async function readStopName(request: Request): Promise<string | null> {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || !("name" in body)) return null;
  if (typeof body.name !== "string") return null;

  const name = body.name.trim();
  return name.length > 0 && name.length <= MAX_NAME_LENGTH ? name : null;
}

export const INVALID_NAME_MESSAGE = `Pole "name" musí být text o délce 1 až ${MAX_NAME_LENGTH} znaků.`;
