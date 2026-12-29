/** Who is signed in, on the server. The token's content is never read. */
import { readSession } from "@/lib/session";

export async function getSessionToken(): Promise<string | undefined> {
  return (await readSession())?.token;
}
