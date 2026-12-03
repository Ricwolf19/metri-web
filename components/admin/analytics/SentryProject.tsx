import { Placeholder } from "@/components/admin/ui";
import {
  PROJECT_LABEL,
  SENTRY_PROJECTS,
  type SentryProject,
} from "@/lib/analytics/errors";
import { sentryProjectSlug } from "@/lib/analytics/sentry";

/** Which Sentry project an issue came from: a short mono pill, "Web" or
 * "App". */
export const ProjectTag = ({ project }: { project: SentryProject }) => (
  <span className="inline-flex shrink-0 items-center rounded-full border border-ink-600 px-1.5 py-px font-mono text-[10px] leading-4 tracking-wide text-ink-300 uppercase">
    {PROJECT_LABEL[project]}
  </span>
);

/** What a card that reads both projects says when one of them didn't answer
 * (the token can't read it, or Sentry is down), so a list or a chart of one
 * project is never taken for both. */
export const unavailableProject = (project: SentryProject) =>
  `The ${PROJECT_LABEL[project].toLowerCase()} project (${sentryProjectSlug(project)}) didn't answer. Check that SENTRY_API_TOKEN can read it, or try again in a minute.`;

/** The note under a combined card, for each project that didn't answer. */
export const MissingProjects = ({
  missing,
}: {
  missing: readonly SentryProject[];
}) =>
  missing.length > 0 ? (
    <div className="mt-4 space-y-1">
      {missing.map((p) => (
        <Placeholder key={p}>{unavailableProject(p)}</Placeholder>
      ))}
    </div>
  ) : null;

/** A combined list with nothing in it while a project is missing: says that
 * the projects that did answer had no issue, not that nothing broke. */
export const NoIssues = ({
  missing,
  when,
}: {
  missing: readonly SentryProject[];
  /** "in this range", "in the last 14 days". */
  when: string;
}) => (
  <Placeholder>
    No unresolved{" "}
    {SENTRY_PROJECTS.filter((p) => !missing.includes(p))
      .map((p) => PROJECT_LABEL[p].toLowerCase())
      .join(" or ")}{" "}
    issue {when}.
  </Placeholder>
);
