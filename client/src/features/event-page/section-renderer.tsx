import type { EventRecord } from "../../types/event";
import type { PageSection, PageTheme } from "../../types/event-page";
import { resolveAssetUrl } from "../../services/asset.service";
export const SectionRenderer = ({
  section,
  event,
  theme,
}: {
  section: PageSection;
  event: EventRecord;
  theme: PageTheme;
}) => {
  const items = section.items ?? [];
  const title = section.heading ?? "";
  if (section.type === "hero")
    return (
      <section className="relative overflow-hidden rounded-2xl bg-slate-950 px-6 py-16 text-white sm:px-12">
        <div className="relative z-10 max-w-2xl">
          <p
            className="mb-4 text-sm font-semibold uppercase tracking-[0.2em]"
            style={{ color: theme.primaryColor }}
          >
            Featured event
          </p>
          {event.logoUrl ? (
            <img
              src={resolveAssetUrl(event.logoUrl)}
              alt={`${event.title} logo`}
              className="mb-5 max-h-14 max-w-36 object-contain"
            />
          ) : null}
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            {title || event.title}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-300">
            {section.body ||
              event.description ||
              "An experience worth making time for."}
          </p>
          <a
            href="#registration"
            className="mt-8 inline-flex rounded-lg px-5 py-3 text-sm font-semibold text-white"
            style={{ backgroundColor: theme.primaryColor }}
          >
            Register for this event
          </a>
        </div>
        {section.imageUrl || event.bannerUrl ? (
          <img
            src={resolveAssetUrl(section.imageUrl ?? event.bannerUrl)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        ) : null}
      </section>
    );
  if (
    section.type === "highlights" ||
    section.type === "speakers" ||
    section.type === "sponsors"
  )
    return (
      <section className="py-12">
        <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <article
              key={`${item.title ?? item.name ?? "item"}-${index}`}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div
                className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-white"
                style={{ backgroundColor: theme.primaryColor }}
              >
                {item.name?.[0] ?? item.title?.[0] ?? "E"}
              </div>
              <h3 className="font-semibold text-slate-950">
                {item.name ?? item.title ?? item.label ?? "Event highlight"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {item.role ??
                  item.company ??
                  item.description ??
                  item.value ??
                  ""}
              </p>
            </article>
          ))}
        </div>
      </section>
    );
  if (section.type === "faq")
    return (
      <section className="py-12">
        <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
        <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {items.map((item, index) => (
            <details key={index} className="p-5">
              <summary className="cursor-pointer font-semibold text-slate-900">
                {item.question}
              </summary>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    );
  if (section.type === "schedule")
    return (
      <section className="py-12">
        <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
          <p className="font-semibold text-slate-900">
            {new Intl.DateTimeFormat("en", { dateStyle: "full" }).format(
              new Date(event.startsAt),
            )}
            {new Date(event.startsAt).toDateString() !==
            new Date(event.endsAt).toDateString()
              ? ` – ${new Intl.DateTimeFormat("en", {
                  dateStyle: "full",
                }).format(new Date(event.endsAt))}`
              : ""}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {new Intl.DateTimeFormat("en", { timeStyle: "short" }).format(
              new Date(event.startsAt),
            )}{" "}
            –{" "}
            {new Intl.DateTimeFormat("en", { timeStyle: "short" }).format(
              new Date(event.endsAt),
            )}
          </p>
        </div>
      </section>
    );
  if (section.type === "venue")
    return (
      <section className="py-12">
        <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          {event.locationType === "online" ? (
            (event.venue?.onlineUrl ?? "Online event")
          ) : (
            <>
              {event.venue?.name}
              {event.venue?.address ? ` · ${event.venue.address}` : ""}
            </>
          )}
        </div>
      </section>
    );
  if (section.type === "contact")
    return (
      <section className="py-12">
        <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
        <p className="mt-3 text-slate-600">
          {section.body || `Questions? Contact ${event.contactEmail}.`}
        </p>
      </section>
    );
  return (
    <section className="py-12">
      <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
      {section.imageUrl ? (
        <img
          src={resolveAssetUrl(section.imageUrl)}
          alt=""
          className="mt-5 max-h-80 w-full rounded-xl object-cover"
        />
      ) : null}
      <p className="mt-4 whitespace-pre-line text-slate-600">{section.body}</p>
    </section>
  );
};
