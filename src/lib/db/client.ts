import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { agendaSettings, availabilityBlocks } from "./schema";

const schema = { availabilityBlocks, agendaSettings };

export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to use Neon storage.");
  }

  return drizzle(neon(process.env.DATABASE_URL), { schema });
}
