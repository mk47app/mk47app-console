import { redirect } from "next/navigation";

import { HoldLoadTime } from "@/components/offer/offer-session-provider";
import { readSession, workOutLoadTime } from "@/lib/session";

/** Rendered per request: the time it hands the screen is never cached. */
export const dynamic = "force-dynamic";

/** The offer screen. It holds no form yet. */
export default async function NewOfferPage() {
  const session = await readSession();
  const serverTime = session ? workOutLoadTime(session) : null;
  // No session, or its time cannot be measured: sign in again, without MSG-07.
  if (!serverTime) redirect("/login");

  return (
    <main>
      <HoldLoadTime serverTime={serverTime} />
    </main>
  );
}
