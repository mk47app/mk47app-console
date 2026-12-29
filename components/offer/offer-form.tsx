"use client";

/**
 * The offer as the operator states it. The open page holds every value, so this
 * form keeps none and judges none. No field has a name: a submit before the
 * scripts run sends nothing that was typed. The browser validates nothing: its own
 * check would stop the ask for an unreal date, which must be sent as empty.
 */
import type { FormEvent } from "react";

import {
  useOfferState,
  useOfferSession,
  useRecordOffer,
} from "@/components/offer/offer-session-provider";
import { OutcomeMessages } from "@/components/offer/outcome-messages";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/lib/i18n";
import type { TextPart } from "@/lib/offer-state";
import type { StockStatement } from "@/lib/offer-types";

const STOCK_STATEMENTS: StockStatement[] = ["while_stock_lasts", "held_until_end_date"];

/** The date box then takes no year longer than four digits. */
const LATEST_DATE = "9999-12-31";

/**
 * A half typed date has no value, so clearing the parts does not reach what the
 * box shows. Writing the empty value does. A box holding a date is left alone.
 */
function emptyHalfTypedDate(input: HTMLInputElement | null): void {
  if (input && input.value === "") input.value = "";
}

export function OfferForm() {
  const { t } = useTranslation("offers");
  const { offer } = useOfferSession();
  const { parts, confirmed, outcome } = useOfferState();
  const record = useRecordOffer();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await record();
  }

  /** What every text and date field shares. */
  const field = (part: TextPart) => ({
    id: part,
    autoComplete: "off",
    value: parts[part],
    onChange: (event: { target: { value: string } }) => offer.setText(part, event.target.value),
  });

  /** A date box, emptied as well when the offer has just been recorded. */
  const dateBox = (part: TextPart) => (
    <Input
      type="date"
      max={LATEST_DATE}
      ref={outcome.kind === "recorded" ? emptyHalfTypedDate : undefined}
      {...field(part)}
    />
  );

  const labelled = (part: TextPart, control: React.ReactNode) => (
    <div className="flex flex-col gap-1">
      <Label htmlFor={part}>{t(`parts.${part}`)}</Label>
      {control}
    </div>
  );

  const box = (id: string, label: string, checked: boolean, onTick: (ticked: boolean) => void) => (
    <div key={id} className="flex items-center gap-2">
      <Checkbox
        id={id}
        autoComplete="off"
        checked={checked}
        onChange={(event) => onTick(event.target.checked)}
      />
      <Label htmlFor={id}>{label}</Label>
    </div>
  );

  return (
    <form
      method="post"
      autoComplete="off"
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-4"
    >
      {labelled("shop", <Input {...field("shop")} />)}
      {labelled("items", <Textarea {...field("items")} />)}
      {labelled("price_or_discount", <Input {...field("price_or_discount")} />)}
      {labelled("conditions", <Textarea {...field("conditions")} />)}
      {labelled("start_date", dateBox("start_date"))}
      {labelled("end_date", dateBox("end_date"))}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">{t("form.stockStatements")}</legend>
        {STOCK_STATEMENTS.map((statement) =>
          box(
            statement,
            t(`stock.${statement}`),
            parts.stock_statements.includes(statement),
            (ticked) => offer.setStock(statement, ticked),
          ),
        )}
      </fieldset>
      {box("shop_agreement_confirmed", t("agreement.label"), confirmed, offer.setConfirmed)}
      <OutcomeMessages outcome={outcome} />
      <Button type="submit" disabled={outcome.kind === "waiting"}>
        {t("form.submit")}
      </Button>
    </form>
  );
}
