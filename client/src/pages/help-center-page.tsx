import { ExternalLink, Mail } from "lucide-react";
import { PageHeader } from "../components/ui/page-header";
import { OrganizationDashboardLayout } from "../layouts/organization-dashboard-layout";

const articles = [
  ["How do I publish an event?", "Open an event, finish the page, form and tickets, then choose Publish."],
  ["How is capacity handled?", "Registrations are checked on the server against both event and ticket capacity."],
  ["Where are participant exports?", "Open an event and choose Participants to search, filter and export CSV."],
];

export const HelpCenterPage = () => (
  <OrganizationDashboardLayout>
    <PageHeader
      title="Help center"
      description="Practical guidance for creating events and welcoming participants."
    />
    <div className="mt-8 grid gap-4">
      {articles.map(([title, description]) => (
        <article
          key={title}
          className="rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        </article>
      ))}
    </div>
    <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-6">
      <h2 className="font-semibold text-slate-900">Still need help?</h2>
      <p className="mt-2 text-sm text-slate-600">
        Our team can help with workspace and event setup questions.
      </p>
      <a
        href="mailto:support@example.com"
        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
      >
        <Mail size={16} /> Email support <ExternalLink size={14} />
      </a>
    </div>
  </OrganizationDashboardLayout>
);
