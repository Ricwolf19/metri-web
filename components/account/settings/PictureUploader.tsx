"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { DEFAULT_LABELS, ES_LABELS } from "uploaderkit";
import {
  createXhrUploadStrategy,
  type UploadStrategy,
  useUploader,
} from "uploaderkit/react";

import { useRefreshSessionUser } from "@/components/account/settings/useRefreshSessionUser";
import { CameraIcon, TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { removeUploadedPicture } from "@/app/account/settings/actions";
import { track } from "@/lib/analytics/track";
import { useI18n } from "@/lib/i18n";
import {
  AVATAR_SCOPE,
  AVATAR_UPLOAD_MAX_BYTES,
  AVATAR_UPLOAD_MAX_LABEL,
  STORAGE_SCOPES,
  UPLOAD_LOCALE_HEADER,
} from "@/lib/storage/scopes";

export type UploaderStatus = {
  tone: "success" | "error";
  message: string;
} | null;

/**
 * Upload, replace or remove the person's own profile photo, under the picture
 * options. uploaderkit's headless `useUploader` does the work: it checks the
 * file against the avatar scope, shrinks it to 512 px on the device, and
 * posts it to `/api/storage/…/upload`, which stores it and makes it the
 * profile picture. Its messages are the kit's own, in the page's language
 * (`ES_LABELS` on /es), and the route answers in that language too.
 *
 * Removing is a settings action that deletes the object by the session's id.
 * Either way the page refreshes from the server, and the header's avatar
 * through `useRefreshSessionUser`.
 */
export const PictureUploader = ({
  userId,
  hasUpload,
  onStatus,
}: {
  userId: string;
  hasUpload: boolean;
  /** The panel's status line: what just happened, or null to clear it. */
  onStatus: (status: UploaderStatus) => void;
}) => {
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const router = useRouter();
  const refreshSessionUser = useRefreshSessionUser();
  const input = useRef<HTMLInputElement>(null);
  const [removing, setRemoving] = useState(false);

  const kitLabels = locale === "es" ? ES_LABELS : DEFAULT_LABELS;

  // The kit's XHR transport (it reports progress), behind one more check: a
  // photo that is still heavier than a request may carry after shrinking
  // stops here, with a message, instead of at Vercel's limit.
  const strategy = useMemo<UploadStrategy>(() => {
    const send = createXhrUploadStrategy({
      endpoint: "/api/storage",
      headers: () => ({ [UPLOAD_LOCALE_HEADER]: locale }),
      labels: kitLabels,
    });
    return (file, scope, entityId, options) =>
      file.size > AVATAR_UPLOAD_MAX_BYTES
        ? Promise.reject(
            new Error(
              t("settings.pictureTooBig", { max: AVATAR_UPLOAD_MAX_LABEL }),
            ),
          )
        : send(file, scope, entityId, options);
  }, [locale, t, kitLabels]);

  const { files, accept, addFiles, isUploading, clear } = useUploader({
    scopes: STORAGE_SCOPES,
    scope: AVATAR_SCOPE,
    entityId: userId,
    strategy,
    uploadOn: "select",
    labels: kitLabels,
    onUploaded: () => {
      clear();
      onStatus({ tone: "success", message: t("settings.pictureUploaded") });
      toast({ title: t("toast.pictureUploaded"), variant: "success" });
      track("profile_picture_uploaded");
      void refreshSessionUser();
      router.refresh();
    },
    onError: (message) => {
      onStatus({ tone: "error", message });
      toast({
        title: t("toast.pictureUploadError"),
        description: message,
        variant: "error",
      });
    },
  });

  const uploading = files.find((file) => file.status === "uploading");

  const remove = async () => {
    onStatus(null);
    setRemoving(true);
    const res = await removeUploadedPicture().catch(() => null);
    setRemoving(false);
    if (!res?.ok) {
      onStatus({ tone: "error", message: t("toast.pictureRemoveError") });
      toast({ title: t("toast.pictureRemoveError"), variant: "error" });
      return;
    }
    onStatus({
      tone: "success",
      message: res.data.pictureCleared
        ? t("settings.pictureRemovedInitial")
        : t("settings.pictureRemoved"),
    });
    track("profile_picture_removed");
    toast({ title: t("toast.pictureRemoved"), variant: "success" });
    if (res.data.pictureCleared) void refreshSessionUser();
  };

  return (
    <div className="rounded-xl border border-ink-600 bg-ink-900/40 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ink-700 text-ink-100">
          <CameraIcon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium [overflow-wrap:anywhere] text-ink-50">
            {hasUpload
              ? t("settings.pictureReplaceTitle")
              : t("settings.pictureUploadTitle")}
          </p>
          <p className="mt-0.5 text-xs [overflow-wrap:anywhere] text-ink-400">
            {t("settings.pictureUploadHint")}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={isUploading}
            disabled={removing}
            onClick={() => input.current?.click()}
          >
            {hasUpload
              ? t("settings.pictureReplace")
              : t("settings.pictureUpload")}
          </Button>
          {hasUpload && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              loading={removing}
              disabled={isUploading}
              onClick={remove}
            >
              <TrashIcon size={16} />
              {t("settings.pictureRemove")}
            </Button>
          )}
        </div>
      </div>
      {uploading && (
        <div className="mt-3 flex items-center gap-3">
          <div
            role="progressbar"
            aria-label={t("settings.pictureUploading")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={uploading.progress}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-700"
          >
            <div
              className="h-full origin-left rounded-full bg-brand transition-transform duration-200 motion-reduce:transition-none"
              style={{ transform: `scaleX(${uploading.progress / 100})` }}
            />
          </div>
          <span className="w-10 text-right font-mono text-xs text-ink-300 tabular-nums">
            {uploading.progress}%
          </span>
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []);
          // Cleared at once, so picking the same file again still fires.
          e.target.value = "";
          if (picked.length === 0) return;
          onStatus(null);
          void addFiles(picked);
        }}
      />
    </div>
  );
};
