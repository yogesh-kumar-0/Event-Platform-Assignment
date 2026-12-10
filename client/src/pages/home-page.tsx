import {
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardList,
  LayoutTemplate,
  LineChart,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { PublicLayout } from "../layouts/public-layout";

const features = [
  {
    icon: LayoutTemplate,
    title: "A page people want to visit",
    description:
      "Shape a polished event page with your story, schedule, speakers, sponsors and venue details.",
  },
  {
    icon: ClipboardList,
    title: "Forms that fit your event",
    description:
      "Collect exactly the information you need with a flexible registration form builder.",
  },
  {
    icon: LineChart,
    title: "A clear view of attendance",
    description:
      "See registrations, ticket capacity and participant details without digging through spreadsheets.",
  },
];
const steps = [
  [
    "01",
    "Set up your event",
    "Start with the essentials: when it happens, where it is and who it is for.",
  ],
  [
    "02",
    "Make it yours",
    "Build a useful public page, add ticket categories and tailor the registration form.",
  ],
  [
    "03",
    "Welcome your participants",
    "Share one clear link, keep an eye on capacity and follow up with confidence.",
  ],
];

export const HomePage = () => (
  <PublicLayout>
    <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-28">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-600">
          Event operations, made clear
        </p>
        <h1 className="mt-5 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-navy-950 sm:text-6xl">
          Make every event feel thoughtfully organized.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-slate-600">
          Plan the details, publish a page that feels like you and give every
          participant a simple way to register.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link to="/signup">
              Create your workspace <ArrowRight size={17} />
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <a href="#features">See how it works</a>
          </Button>
        </div>
        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
          <span className="flex items-center gap-2">
            <Check size={16} className="text-emerald-600" />
            Free event registration
          </span>
          <span className="flex items-center gap-2">
            <Check size={16} className="text-emerald-600" />
            Secure organization access
          </span>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              A calmer event workspace
            </p>
            <p className="mt-1 text-lg font-bold text-navy-950">
              Everything in one place
            </p>
          </div>
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
            <CalendarDays size={20} />
          </div>
        </div>
        <div className="space-y-3 py-6">
          <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
              <LayoutTemplate size={17} />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Public event page</p>
              <p className="mt-1 text-sm text-slate-500">
                A thoughtful home for your event details.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
              <Users size={17} />
            </div>
            <div>
              <p className="font-semibold text-slate-900">
                Participant registration
              </p>
              <p className="mt-1 text-sm text-slate-500">
                A straightforward experience for attendees.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">
            <div className="rounded-lg bg-amber-50 p-2 text-amber-700">
              <ShieldCheck size={17} />
            </div>
            <div>
              <p className="font-semibold text-slate-900">
                Capacity with confidence
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Availability is checked securely on the server.
              </p>
            </div>
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-400">
          Designed for meetups, workshops, conferences and community gatherings.
        </p>
      </div>
    </section>
    <section id="features" className="border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-600">
            Made for the work behind the event
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
            The useful parts, without the busywork.
          </h2>
          <p className="mt-4 leading-7 text-slate-600">
            Give your team a dependable foundation for the details participants
            care about most.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article key={title} className="border-l-2 border-blue-100 pl-5">
              <Icon size={21} className="text-blue-700" />
              <h3 className="mt-5 font-semibold text-slate-950">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
    <section id="workflow" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-600">
            A simple rhythm
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy-950">
            From first detail to final attendee.
          </h2>
          <p className="mt-4 leading-7 text-slate-600">
            The platform follows the way event teams actually work, so your
            public page and internal workspace stay connected.
          </p>
        </div>
        <div className="divide-y divide-slate-200">
          {steps.map(([number, title, description]) => (
            <div
              key={number}
              className="grid gap-4 py-6 sm:grid-cols-[56px_1fr]"
            >
              <span className="text-sm font-bold text-blue-700">{number}</span>
              <div>
                <h3 className="font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
    <section className="bg-navy-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-16 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Ready to give your next event a clearer home?
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
            Create your workspace, build the page and share one link with your
            participants.
          </p>
        </div>
        <Button asChild size="lg">
          <Link to="/signup">
            Create an account <ArrowRight size={17} />
          </Link>
        </Button>
      </div>
    </section>
  </PublicLayout>
);
