import { ADMIN_PAGES } from "@/components/admin/nav";
import { Overview } from "@/components/admin/Overview";
import { PageHeader } from "@/components/admin/ui";

const AdminPage = () => (
  <>
    <PageHeader {...ADMIN_PAGES.overview} />
    <Overview />
  </>
);

export default AdminPage;
