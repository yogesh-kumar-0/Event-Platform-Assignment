import { Link } from "react-router-dom";
import { LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { PageHeader } from "../components/ui/page-header";
import { OrganizationDashboardLayout } from "../layouts/organization-dashboard-layout";

export const AccountSettingsPage = () => (
  <OrganizationDashboardLayout>
    <PageHeader
      title="Account settings"
      description="Review your account access and workspace security details."
    />
    <div className="mt-8 grid gap-5 lg:grid-cols-2">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
            <Mail size={18} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Email access</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Your account email is used for sign-in, verification and event
              notifications. Contact support if it needs to be changed.
            </p>
          </div>
        </div>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
            <ShieldCheck size={18} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Sessions</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Sessions use secure HttpOnly cookies and can be invalidated by
              signing out.
            </p>
          </div>
        </div>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-slate-100 p-2 text-slate-700">
            <LockKeyhole size={18} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Password</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Use the password reset flow to change your password securely.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-flex text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Open password reset
            </Link>
          </div>
        </div>
      </section>
    </div>
  </OrganizationDashboardLayout>
);
