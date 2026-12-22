import { SmartphoneIcon } from "@/components/icons";
import { APP_DEMO_LABEL, appDemoCopy } from "@/lib/docs/app-demos";
import type { Locale } from "@/lib/i18n/config";

/**
 * Used inside MDX on a line of its own: <AppDemo id="set-row" />. The app
 * draws its real component there, to try; the web shows a still figure that
 * names the demo and says what the app's version does. No download link:
 * that is `<AppCallout>`'s. An unknown id throws (`appDemoCopy`), and
 * `lib/docs/app-demos.test.ts` catches it in a guide first.
 */
export const AppDemo = ({ id, locale }: { id: string; locale: Locale }) => {
  const { title, body } = appDemoCopy(id, locale);
  return (
    <figure className="my-6 rounded-xl border border-dashed border-ink-500/50 bg-ink-850 p-4">
      <p className="flex items-center gap-2 font-mono text-xs tracking-wide text-ink-300 uppercase">
        <SmartphoneIcon size={14} className="shrink-0 text-brand" />
        {APP_DEMO_LABEL[locale]}
      </p>
      <figcaption className="mt-2">
        <strong className="block font-semibold text-ink-50">{title}</strong>
        <span className="mt-1 block text-sm leading-relaxed text-ink-200">
          {body}
        </span>
      </figcaption>
    </figure>
  );
};
