import { redirect } from "next/navigation";

import { OfferForm } from "@/components/offer/offer-form";
import { HoldLoadTime } from "@/components/offer/offer-session-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { t } from "@/lib/i18n";
import { readSession, workOutLoadTime } from "@/lib/session";

/** Rendered per request: the time it hands the screen is never cached. */
export const dynamic = "force-dynamic";

/** The offer screen: a header slot with the title and a content slot with one card. */
export default async function NewOfferPage() {
  const session = await readSession();
  const serverTime = session ? workOutLoadTime(session) : null;
  // No session, or its time cannot be measured: sign in again, without MSG-07.
  if (!serverTime) redirect("/login");

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4">
      <HoldLoadTime serverTime={serverTime} />
      <header>
        <h1 className="text-xl font-semibold">{t("offers.page.title")}</h1>
      </header>
      <div>
        <Card>
          <CardHeader>
            <CardTitle>{t("offers.form.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <OfferForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
