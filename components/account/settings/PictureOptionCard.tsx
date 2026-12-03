"use client";

import type { UseFormRegisterReturn } from "react-hook-form";

import { CameraIcon } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import type { PictureOption, PictureSource } from "@/lib/account/picture";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

const LABEL_KEY: Record<PictureSource, TranslationKey> = {
  upload: "settings.pictureUploadOption",
  google: "settings.pictureGoogle",
  github: "settings.pictureGithub",
  none: "settings.pictureNone",
};
const DESC_KEY: Record<PictureSource, TranslationKey> = {
  upload: "settings.pictureUploadOptionDesc",
  google: "settings.pictureFromLinked",
  github: "settings.pictureFromLinked",
  none: "settings.pictureNoneDesc",
};

/**
 * One choice in the profile-picture form (`PictureSection`): a radio card
 * with the photo's preview, drawn by the same `Avatar` as the header, its
 * name and where it comes from. "Your photo" before one is uploaded is shown
 * with a camera placeholder and can't be picked.
 */
export const PictureOptionCard = ({
  option,
  name,
  email,
  input,
}: {
  option: PictureOption;
  name: string;
  email: string;
  /** The form's `register("source")`, spread on the radio. */
  input: UseFormRegisterReturn<"source">;
}) => {
  const t = useT();
  const empty = option.source === "upload" && !option.url;
  return (
    <label
      className={cn(
        "flex min-w-0 cursor-pointer items-center gap-3 rounded-field border border-ink-600 bg-ink-850 px-4 py-3 transition-colors",
        "hover:border-ink-500 hover:bg-ink-800",
        "has-[:checked]:border-brand/60 has-[:checked]:bg-brand/10",
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40",
        "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 has-[:disabled]:hover:border-ink-600 has-[:disabled]:hover:bg-ink-850",
      )}
    >
      <input
        type="radio"
        value={option.source}
        className="peer sr-only"
        disabled={empty}
        {...input}
      />
      {empty ? (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-dashed border-ink-500 text-ink-400">
          <CameraIcon size={16} />
        </span>
      ) : (
        <Avatar
          name={name}
          email={email}
          image={option.url}
          className={
            option.url
              ? "border-ink-600"
              : "border-brand/30 bg-brand/10 text-brand"
          }
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium [overflow-wrap:anywhere] text-ink-50">
          {t(LABEL_KEY[option.source])}
        </span>
        <span className="mt-0.5 block text-xs [overflow-wrap:anywhere] text-ink-400">
          {t(
            empty
              ? "settings.pictureUploadOptionEmpty"
              : DESC_KEY[option.source],
          )}
        </span>
      </span>
      <span
        aria-hidden
        className="flex size-4 shrink-0 items-center justify-center rounded-full border border-ink-500 peer-checked:border-brand peer-checked:[&>span]:scale-100"
      >
        <span className="size-2 scale-0 rounded-full bg-brand transition-transform" />
      </span>
    </label>
  );
};
