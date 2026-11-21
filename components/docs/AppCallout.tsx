import Link from "next/link";

import { Callout } from "@/components/docs/Callout";
import { proseLinkClass } from "@/components/docs/prose";
import { isAppFeature } from "@/lib/app-features";
import { createT, type Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import { cn } from "@/lib/utils";

/**
 * Used inside MDX at the end of a section the mobile app carries out:
 * <AppCallout feature="weighins" />. Says what the app keeps on the phone
 * (`app.feature.<id>`) and links the download page, which words the beta.
 * An id outside `APP_FEATURES` throws, so a typo fails the build instead of
 * shipping an empty box (`lib/docs/app-callouts.test.ts` catches it first).
 */
export const AppCallout = ({
  feature,
  locale,
}: {
  feature: string;
  locale: Locale;
}) => {
  if (!isAppFeature(feature))
    throw new Error(
      `AppCallout: unknown app feature "${feature}"; use one of APP_FEATURES (lib/app-features.ts).`,
    );
  const t = createT(locale);
  return (
    <Callout type="app" locale={locale}>
      <strong className="block font-semibold text-ink-50">
        {t("app.callout.title")}
      </strong>
      <span className="mt-1 block">{t(`app.feature.${feature}`)}</span>
      <Link
        href={routePath("download", locale)}
        className={cn(proseLinkClass, "mt-2 inline-block font-medium")}
      >
        {t("app.callout.cta")}
      </Link>
    </Callout>
  );
};
