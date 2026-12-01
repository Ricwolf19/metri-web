"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { StarSolidIcon } from "@/components/icons";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/toast";
import { track } from "@/lib/analytics/track";
import { type FavoriteItemType, toggleFavorite } from "@/lib/favorites/actions";
import { useT } from "@/lib/i18n";

/** Unpin a favorite from the account view, then refresh the server data. */
export const UnpinButton = ({
  itemType,
  itemId,
}: {
  itemType: FavoriteItemType;
  itemId: string;
}) => {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const res = await toggleFavorite({ itemType, itemId }).catch(
        () => ({ ok: false, reason: "error" }) as const,
      );
      if (!res.ok) {
        toast({ title: t("toast.favError"), variant: "error" });
        return;
      }
      track("favorite_toggled", {
        item_type: itemType,
        item_id: itemId,
        favorited: false,
      });
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label={t("favorites.unpin")}
      title={t("favorites.unpin")}
      aria-busy={pending || undefined}
      className="inline-flex w-11 shrink-0 items-center justify-center rounded-card border border-ink-600 bg-ink-800 text-brand transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none disabled:opacity-50"
    >
      {pending ? <Spinner size="sm" /> : <StarSolidIcon size={16} />}
    </button>
  );
};
