import { offerMessages, type OfferMessageId } from "@/lib/offer-messages";
import type { OfferOutcome } from "@/lib/offer-state";
import { cn } from "@/lib/utils";

const PROGRESS: Partial<Record<OfferMessageId, string>> = {
  "MSG-01": "text-success",
  "MSG-04": "text-muted",
};

/** What the last ask came to. */
export function OutcomeMessages({ outcome }: Readonly<{ outcome: OfferOutcome }>) {
  return (
    <div className="flex flex-col gap-2">
      {offerMessages(outcome).map(({ id, text }) => (
        <p
          key={id}
          data-message={id}
          role={PROGRESS[id] ? "status" : "alert"}
          className={cn("text-sm", PROGRESS[id] ?? "text-destructive")}
        >
          {text}
        </p>
      ))}
    </div>
  );
}
