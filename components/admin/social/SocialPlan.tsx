import { Composer } from "@/components/admin/social/Composer";
import { Panel, Section } from "@/components/admin/ui";
import { CheckIcon, ExternalLinkIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import type { SocialPiece } from "@/lib/social/compose";
import {
  type LaunchPhase,
  LAUNCH_CHECKLIST,
  LAUNCH_PHASES,
  SOCIAL_CHANNELS,
} from "@/lib/social/plan";
import { cn } from "@/lib/utils";

const Channels = () => (
  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
    {SOCIAL_CHANNELS.map((channel) => (
      <Panel key={channel.id} className="flex flex-col">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-ink-50">{channel.name}</h3>
          <Badge variant={channel.priority === 1 ? "default" : "outline"}>
            <span className="font-mono">P{channel.priority}</span>
          </Badge>
        </div>
        <p className="mt-2 text-sm text-ink-200">{channel.why}</p>
        <dl className="mt-3 space-y-2 text-xs">
          <div>
            <dt className="font-mono tracking-widest text-ink-500 uppercase">
              Post
            </dt>
            <dd className="mt-0.5 text-ink-300">{channel.formats}</dd>
          </div>
          <div>
            <dt className="font-mono tracking-widest text-ink-500 uppercase">
              Cadence
            </dt>
            <dd className="mt-0.5 text-ink-300">{channel.cadence}</dd>
          </div>
        </dl>
        <div className="mt-auto pt-4 text-xs">
          {channel.profile ? (
            <a
              href={channel.profile}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
            >
              Open the profile
              <ExternalLinkIcon size={13} />
            </a>
          ) : (
            <span className="text-ink-400">
              Handle not claimed yet (`profile` in lib/social/plan.ts)
            </span>
          )}
        </div>
      </Panel>
    ))}
  </div>
);

const Checklist = ({ current }: { current: LaunchPhase }) => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
    {LAUNCH_PHASES.map((phase) => {
      const now = phase.id === current;
      return (
        <Panel key={phase.id} className={cn(now && "border-brand/40")}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-ink-50">{phase.title}</h3>
            {now ? <Badge>Now</Badge> : null}
          </div>
          <ul className="mt-3 space-y-2">
            {LAUNCH_CHECKLIST[phase.id].map((item) => (
              <li key={item} className="flex gap-2 text-sm text-ink-300">
                <CheckIcon
                  size={15}
                  className={cn(
                    "mt-0.5 shrink-0",
                    now ? "text-brand" : "text-ink-500",
                  )}
                />
                {item}
              </li>
            ))}
          </ul>
        </Panel>
      );
    })}
  </div>
);

/**
 * `/admin/social`: the composer first (every guide, calculator and exercise
 * as a post for any channel, with its images and an optional AI draft), then
 * the launch checklist with the current phase lit (from
 * `appDistribution.status`), then the channels in set-up order.
 */
export const SocialPlan = ({
  phase,
  pieces,
  aiEnabled,
}: {
  phase: LaunchPhase;
  pieces: SocialPiece[];
  aiEnabled: boolean;
}) => (
  <div className="space-y-10">
    <Section
      title="Compose"
      description="Pick a page and a channel: the post fits that channel, its link is tagged utm_source=<channel>, utm_campaign=<page>, and it leaves by copy, share link or the platform's own studio. Nothing posts by itself."
    >
      <Panel>
        <Composer pieces={pieces} aiEnabled={aiEnabled} />
      </Panel>
    </Section>
    <Section
      title="Launch"
      description="What to do around the app's store launch. The lit column follows the Download page's status (appDistribution in lib/site.ts)."
    >
      <Checklist current={phase} />
    </Section>
    <Section
      title="Channels"
      description="Where Metri posts, in the order to set them up. One vertical clip serves Instagram, TikTok and YouTube Shorts; Facebook takes the Reels cross-posted."
    >
      <Channels />
    </Section>
  </div>
);
