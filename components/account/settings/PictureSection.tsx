"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { PictureOptionCard } from "@/components/account/settings/PictureOptionCard";
import {
  PictureUploader,
  type UploaderStatus,
} from "@/components/account/settings/PictureUploader";
import {
  PanelStatus,
  SettingsPanel,
} from "@/components/account/settings/SettingsPanel";
import { useRefreshSessionUser } from "@/components/account/settings/useRefreshSessionUser";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { setProfilePicture } from "@/app/account/settings/actions";
import type { PictureOption, PictureSource } from "@/lib/account/picture";
import { track } from "@/lib/analytics/track";
import { useT } from "@/lib/i18n";

/** Empty when the stored photo matches no option, so any pick is a change. */
type PictureForm = { source: PictureSource | "" };

/**
 * Profile picture: a photo they uploaded, the photo of a linked Google or
 * GitHub account, or none (the initial). The options come from the page,
 * resolved on the server from the person's linked accounts and the storage
 * bucket; the form sends only the chosen source. Each option previews through
 * the same `Avatar` the header and the identity card draw.
 *
 * With uploads on (the B2 variables set), "Your photo" leads the options and
 * `PictureUploader` sits under them: an upload becomes the picture at once,
 * and "Your photo" can be picked only once one is stored. Without them the
 * panel offers the linked photos and none, and marks uploads in development.
 */
export const PictureSection = ({
  id,
  userId,
  name,
  email,
  options,
  current,
}: {
  id: string;
  userId: string;
  name: string;
  email: string;
  options: PictureOption[];
  current: PictureSource | null;
}) => {
  const t = useT();
  const { toast } = useToast();
  const refreshSessionUser = useRefreshSessionUser();

  // `values` follows the server: a disconnect that clears the photo (or
  // removes an option) resets the form to what is stored now.
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PictureForm>({ values: { source: current ?? "" } });
  const [saved, setSaved] = useState(false);
  // What the uploader last did (uploaded, removed, failed), for the same
  // status line the form's save uses.
  const [notice, setNotice] = useState<UploaderStatus>(null);

  const onSubmit = handleSubmit(async (values) => {
    setSaved(false);
    setNotice(null);
    if (!values.source) return;
    const res = await setProfilePicture(values.source).catch(() => null);
    if (res?.ok) {
      reset(values);
      setSaved(true);
      track("profile_picture_changed", { source: values.source });
      toast({ title: t("toast.pictureSaved"), variant: "success" });
      void refreshSessionUser();
      return;
    }
    // The action's own messages are English: name the failure here.
    const message = t(
      res?.error.code !== "validation"
        ? "settings.errorGeneric"
        : res.error.fieldErrors?.source === "missing"
          ? "settings.pictureUploadMissing"
          : "settings.pictureUnavailable",
    );
    setError("root.server", { message });
    toast({
      title: t("toast.pictureError"),
      description: message,
      variant: "error",
    });
  });

  const serverError = errors.root?.server?.message ?? null;
  const linkedCount = options.filter(
    (o) => o.source === "google" || o.source === "github",
  ).length;
  const upload = options.find((o) => o.source === "upload");

  const onUploaderStatus = (status: UploaderStatus) => {
    setNotice(status);
    setSaved(false);
    clearErrors("root.server");
  };

  const status: UploaderStatus = notice
    ? notice
    : serverError
      ? { tone: "error", message: serverError }
      : saved
        ? { tone: "success", message: t("settings.pictureSaved") }
        : null;

  return (
    <form onSubmit={onSubmit}>
      <SettingsPanel
        id={id}
        title={t("settings.pictureTitle")}
        description={
          upload ? t("settings.pictureDescUploads") : t("settings.pictureDesc")
        }
        footer={
          <>
            <PanelStatus
              message={status?.message ?? null}
              tone={status?.tone ?? "success"}
            />
            <Button
              type="submit"
              size="sm"
              loading={isSubmitting}
              disabled={!isDirty}
            >
              {isSubmitting ? t("settings.saving") : t("settings.save")}
            </Button>
          </>
        }
      >
        <fieldset className="space-y-3">
          <legend className="sr-only">{t("settings.pictureTitle")}</legend>
          {current === null && (
            <p className="text-sm text-ink-300">
              {t("settings.pictureCurrentOther")}
            </p>
          )}
          <div className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
            {options.map((option) => (
              <PictureOptionCard
                key={option.source}
                option={option}
                name={name}
                email={email}
                input={register("source", { required: true })}
              />
            ))}
          </div>
          {linkedCount < 2 && (
            <p className="text-xs text-ink-400">
              {t("settings.pictureLinkHint")}
            </p>
          )}
        </fieldset>
        {upload ? (
          <div className="mt-4">
            <PictureUploader
              userId={userId}
              hasUpload={Boolean(upload.url)}
              onStatus={onUploaderStatus}
            />
          </div>
        ) : (
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-ink-300">
            <Badge variant="outline" className="font-mono">
              {t("settings.pictureUploadWip")}
            </Badge>
            {t("settings.pictureUploadWipDesc")}
          </p>
        )}
      </SettingsPanel>
    </form>
  );
};
