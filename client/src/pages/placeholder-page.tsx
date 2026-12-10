import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { PageHeader } from "../components/ui/page-header";
import { OrganizationDashboardLayout } from "../layouts/organization-dashboard-layout";

export const PlaceholderPage = ({ title }: { title: string }) => (
  <OrganizationDashboardLayout>
    <PageHeader
      title={title}
      description="This workspace area is ready for the next product phase."
      action={
        <Button asChild>
          <Link to="/dashboard">Back to overview</Link>
        </Button>
      }
    />
    <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <p className="text-sm text-slate-500">
        The shared design system is active on this route.
      </p>
    </div>
  </OrganizationDashboardLayout>
);
