import type { Metadata } from "next";

import { AccountView } from "@/components/account/AccountView";
import {
  getAccountPicture,
  getUserNotificationPrefs,
  getUserProfile,
  getUserProviderIds,
} from "@/lib/account/settings";
import { getAccountStats } from "@/lib/account/stats";
import { requireUser } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

const AccountPage = async () => {
  const user = await requireUser();
  const [profile, picture, providerIds, prefs, stats] = await Promise.all([
    getUserProfile(user.id),
    getAccountPicture(user.id, user.image ?? null),
    getUserProviderIds(user.id),
    getUserNotificationPrefs(user.id),
    getAccountStats(user.id),
  ]);

  return (
    <AccountView
      user={user}
      profile={profile}
      picture={picture}
      providerIds={providerIds}
      prefs={prefs}
      stats={stats}
      locale="en"
    />
  );
};

export default AccountPage;
