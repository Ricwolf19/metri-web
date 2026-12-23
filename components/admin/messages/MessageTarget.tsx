import { useId } from "react";
import {
  type Control,
  Controller,
  type UseFormRegister,
} from "react-hook-form";

import type { MessageFields } from "@/components/admin/messages/fields";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented, type SegmentedOption } from "@/components/ui/segmented";
import { Textarea } from "@/components/ui/textarea";
import { isDated, LIMITS, type MessageTrigger } from "@/lib/messages/model";
import { RUN_TIME } from "@/lib/messages/words";

const TRIGGERS: SegmentedOption<MessageTrigger>[] = [
  { value: "now", label: "Now" },
  { value: "date", label: "On a day" },
  { value: "yearly", label: "Every year" },
  { value: "signup", label: "After sign-up" },
];
const LOCALES: SegmentedOption<MessageFields["locale"]>[] = [
  { value: "all", label: "Both" },
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
];
const PLANS: SegmentedOption<MessageFields["plan"]>[] = [
  { value: "all", label: "Any plan" },
  { value: "free", label: "Free" },
  { value: "premium", label: "Premium" },
];

/** One of the form's choices, as a segmented control. */
const Choice = <N extends "trigger" | "locale" | "plan">({
  control,
  name,
  label,
  options,
}: {
  control: Control<MessageFields>;
  name: N;
  label: string;
  options: SegmentedOption<MessageFields[N]>[];
}) => (
  <Controller
    control={control}
    name={name}
    render={({ field }) => (
      <Segmented<MessageFields[N]>
        aria-label={label}
        size="sm"
        value={field.value as MessageFields[N]}
        onValueChange={field.onChange}
        options={options}
      />
    )}
  />
);

/** When a message goes out, and to whom. */
export const MessageTarget = ({
  control,
  register,
  trigger,
  today,
}: {
  control: Control<MessageFields>;
  register: UseFormRegister<MessageFields>;
  trigger: MessageTrigger;
  today: string;
}) => {
  const ids = useId();
  return (
    <>
      <fieldset className="min-w-0 space-y-3">
        <legend className="text-sm font-medium text-ink-200">When</legend>
        <Choice
          control={control}
          name="trigger"
          label="When it goes out"
          options={TRIGGERS}
        />
        {isDated(trigger) && (
          <div className="space-y-1.5">
            <Label htmlFor={`${ids}-day`}>
              {trigger === "date" ? "Day" : "First day"}
            </Label>
            <Input
              id={`${ids}-day`}
              type="date"
              min={trigger === "date" ? today : undefined}
              {...register("sendOn")}
            />
          </div>
        )}
        {trigger === "signup" && (
          <div className="space-y-1.5">
            <Label htmlFor={`${ids}-delay`}>Days after sign-up</Label>
            <Input
              id={`${ids}-delay`}
              type="number"
              inputMode="numeric"
              min={0}
              max={LIMITS.delayDays}
              step={1}
              {...register("delayDays")}
            />
          </div>
        )}
        {trigger !== "now" && (
          <p className="text-xs text-ink-400">Goes out {RUN_TIME}.</p>
        )}
      </fieldset>

      <fieldset className="min-w-0 space-y-3">
        <legend className="text-sm font-medium text-ink-200">Who</legend>
        <Choice
          control={control}
          name="locale"
          label="Language they read"
          options={LOCALES}
        />
        <Choice control={control} name="plan" label="Plan" options={PLANS} />
        <div className="space-y-1.5">
          <Label htmlFor={`${ids}-emails`}>Only these accounts</Label>
          <Textarea
            id={`${ids}-emails`}
            rows={3}
            placeholder="Emails, one a line. Empty = everyone above"
            className="min-h-0"
            {...register("emails")}
          />
        </div>
      </fieldset>
    </>
  );
};
