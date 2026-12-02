import { CloudSyncIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import type { TFunction } from "@/lib/i18n/config";

/**
 * What Premium sync would show on a page a free account opens (activity, body
 * map): a glowing card with the sync glyph, what the plan does, and a "Work in
 * progress" label where a request link used to be, since there is nothing to
 * request yet.
 */
export const PremiumUpsell = ({ t }: { t: TFunction }) => (
  <div className="relative overflow-hidden rounded-card border border-ink-600 bg-ink-850 p-6">
    <div
      aria-hidden
      className="glow-brand pointer-events-none absolute inset-x-0 top-0 h-24"
    />
    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-field border border-brand/30 bg-brand/10 text-brand">
          <CloudSyncIcon size={20} />
        </span>
        <div>
          <p className="font-semibold text-ink-50">
            {t("activity.sync.upsellTitle")}
          </p>
          <p className="mt-1 max-w-xl text-sm text-ink-300">
            {t("activity.sync.upsellBody")}
          </p>
        </div>
      </div>
      <Badge
        variant="outline"
        className="shrink-0 self-start px-4 py-2 text-sm sm:self-auto"
      >
        {t("account.tier.wip")}
      </Badge>
    </div>
  </div>
);
