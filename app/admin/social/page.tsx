import { connection } from "next/server";

import { ADMIN_PAGES } from "@/components/admin/nav";
import { SocialPlan } from "@/components/admin/social/SocialPlan";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { appDistribution } from "@/lib/site";
import { readSocialPieces } from "@/lib/social/pieces";
import { launchPhase } from "@/lib/social/plan";

// "Draft with AI" runs as this page's server action: one Claude call, which
// can take most of a minute for a carousel.
export const maxDuration = 60;

/** The social desk. The admin is checked before anything is read: the
 * layout's gate doesn't run on a client navigation between admin pages. */
const SocialPage = async () => {
  await connection();
  await requireAdmin();
  return (
    <>
      <PageHeader {...ADMIN_PAGES.social} />
      <SocialPlan
        phase={launchPhase(appDistribution.status)}
        pieces={readSocialPieces()}
        aiEnabled={Boolean(process.env.ANTHROPIC_API_KEY?.trim())}
      />
    </>
  );
};

export default SocialPage;
