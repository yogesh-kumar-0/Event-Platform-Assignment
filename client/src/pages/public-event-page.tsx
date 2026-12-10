import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useParams } from "react-router-dom";
import { DynamicFormRenderer } from "../features/registration-form/dynamic-form-renderer";
import { SectionRenderer } from "../features/event-page/section-renderer";
import { PublicLayout } from "../layouts/public-layout";
import {
  usePublicEvent,
  useSubmitPublicRegistration,
} from "../hooks/use-public-event";
import { ErrorState, LoadingState } from "../components/ui/states";
import { Button } from "../components/ui/button";
import { resolveAssetUrl } from "../services/asset.service";

export const PublicEventPage = () => {
  const { slug } = useParams();
  const query = usePublicEvent(slug);
  const [selectedTicketId, setTicketId] = useState("");
  const [confirmation, setConfirmation] = useState<{
    id: string;
    message: string;
    email?: string;
    emailSent?: boolean;
    duplicate?: boolean;
    ticketCategoryId: string;
  }>();
  const [qrGeneration, setQrGeneration] = useState<{
    key: string;
    url?: string;
    error?: string;
  }>();
  const registration = useSubmitPublicRegistration(slug ?? "");
  const ticketQrKey =
    query.data && confirmation
      ? `${query.data.event.slug}:${confirmation.id}:${confirmation.ticketCategoryId}`
      : undefined;
  const ticketQrPayload =
    query.data && confirmation
      ? JSON.stringify({
          eventSlug: query.data.event.slug,
          ticketCategoryId: confirmation.ticketCategoryId,
          registrationId: confirmation.id,
        })
      : undefined;
  useEffect(() => {
    if (!ticketQrKey || !ticketQrPayload) return;
    let cancelled = false;
    void QRCode.toDataURL(ticketQrPayload, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: "H",
    })
      .then((url) => {
        if (!cancelled) setQrGeneration({ key: ticketQrKey, url });
      })
      .catch((error: unknown) => {
        if (!cancelled)
          setQrGeneration({
            key: ticketQrKey,
            error:
              error instanceof Error
                ? error.message
                : "Ticket QR code could not be generated.",
          });
      });
    return () => {
      cancelled = true;
    };
  }, [ticketQrKey, ticketQrPayload]);
  if (query.isLoading)
    return (
      <PublicLayout>
        <LoadingState />
      </PublicLayout>
    );
  if (query.isError || !query.data)
    return (
      <PublicLayout>
        <div className="mx-auto max-w-3xl px-5 py-16">
          <ErrorState
            message="This event is unavailable."
            onRetry={() => void query.refetch()}
          />
        </div>
      </PublicLayout>
    );
  const { event, page, form, tickets } = query.data;
  const ticketQr =
    ticketQrKey && qrGeneration?.key === ticketQrKey
      ? qrGeneration.url
      : undefined;
  const ticketQrError =
    ticketQrKey && qrGeneration?.key === ticketQrKey
      ? qrGeneration.error
      : undefined;
  const selectedTicket = tickets.find(
    (ticket) =>
      ticket._id === (confirmation?.ticketCategoryId ?? selectedTicketId),
  );
  const ticketId = tickets.some(
    (ticket) => ticket._id === selectedTicketId && ticket.isAvailable,
  )
    ? selectedTicketId
    : "";
  const theme = page?.theme ?? {
    primaryColor: "#2563eb",
    accentColor: "#0f172a",
    fontFamily: "sans" as const,
  };
  const sections = [...(page?.sections ?? [])].sort(
    (a, b) => a.order - b.order,
  );
  return (
      <div
        className="mx-auto max-w-6xl px-5 py-8 lg:px-8"
        style={{
          fontFamily:
            theme.fontFamily === "serif"
              ? "Georgia, serif"
              : "Inter, sans-serif",
        }}
      >
        {sections.map((section) => (
          <SectionRenderer
            key={section.id}
            section={section}
            event={event}
            theme={theme}
          />
        ))}
        {!sections.length ? (
          <section className="relative overflow-hidden rounded-2xl bg-slate-950 px-6 py-16 text-white">
            <div className="relative z-10 max-w-2xl">
              {event.logoUrl ? (
                <img
                  src={resolveAssetUrl(event.logoUrl)}
                  alt={`${event.title} logo`}
                  className="mb-5 max-h-14 max-w-36 object-contain"
                />
              ) : null}
              <h1 className="text-4xl font-bold">{event.title}</h1>
              <p className="mt-4 max-w-2xl text-slate-300">
                {event.description}
              </p>
            </div>
            {event.bannerUrl ? (
              <img
                src={resolveAssetUrl(event.bannerUrl)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-30"
              />
            ) : null}
          </section>
        ) : null}
        <section
          id="registration"
          className="grid gap-8 border-t border-slate-200 py-12 lg:grid-cols-[0.8fr_1.2fr]"
        >
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
              Registration
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">
              Join the event
            </h2>
            <p className="mt-3 text-slate-600">
              {event.registrationsOpen
                ? "Choose a free ticket and complete the form."
                : "Registrations are closed for this event."}
            </p>
            <div className="mt-6 space-y-3">
              {!tickets.length ? (
                <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                  No ticket categories are available for this event yet.
                </p>
              ) : null}
              {tickets.map((ticket) => (
                <button
                  type="button"
                  key={ticket._id}
                  disabled={
                    !ticket.isAvailable || Boolean(confirmation)
                  }
                  onClick={() => setTicketId(ticket._id)}
                  className={`w-full rounded-xl border p-4 text-left ${ticketId === ticket._id ? "border-blue-600 bg-blue-50" : "border-slate-200 bg-white"}`}
                >
                  <div className="flex justify-between gap-4">
                    <span className="font-semibold text-slate-900">
                      {ticket.name}
                    </span>
                    <span className="text-sm text-slate-500">
                      {ticket.remainingSeats} left
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {ticket.description}
                  </p>
                  {!ticket.isAvailable && event.registrationsOpen ? (
                    <p className="mt-2 text-xs font-medium text-amber-700">
                      {ticket.remainingSeats < 1
                        ? "This category is sold out."
                        : ticket.registrationStartsAt &&
                            new Date(ticket.registrationStartsAt) > new Date()
                          ? `Registration opens ${new Date(ticket.registrationStartsAt).toLocaleString()}.`
                          : "Registration for this category is closed."}
                    </p>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            {confirmation ? (
              <div className="py-6 text-center">
                <p className="text-sm font-semibold text-green-700">
                  Registration confirmed
                </p>
                <h3 className="mt-2 text-2xl font-bold text-slate-950">
                  You are on the list
                </h3>
                <p className="mt-3 text-slate-600">
                  Your registration ID is <strong>{confirmation.id}</strong>.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {confirmation.message}
                </p>
                <div className="mx-auto mt-6 max-w-sm rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <p className="font-semibold text-slate-900">{event.title}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedTicket?.name ?? "Event ticket"}
                  </p>
                  {ticketQr ? (
                    <img
                      src={ticketQr}
                      alt="Registration ticket QR code"
                      className="mx-auto mt-4 h-48 w-48"
                    />
                  ) : ticketQrError ? (
                    <p role="alert" className="mt-4 text-sm text-red-600">
                      {ticketQrError}
                    </p>
                  ) : (
                    <p className="mt-4 text-sm text-slate-500">
                      Generating ticket QR…
                    </p>
                  )}
                  <p className="mt-3 text-xs text-slate-500">
                    Scan code or show registration ID at check-in
                  </p>
                  <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
                    {confirmation.id}
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {ticketQr ? (
                      <a
                        href={ticketQr}
                        download={`${event.slug}-${confirmation.id}-ticket.png`}
                        className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        Download QR ticket
                      </a>
                    ) : null}
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => window.print()}
                    >
                      Print ticket
                    </Button>
                  </div>
                </div>
                {confirmation.emailSent === true ? (
                  <p className="mt-4 text-sm text-green-700">
                    Confirmation email sent to {confirmation.email}.
                  </p>
                ) : confirmation.emailSent === false ? (
                  <p role="status" className="mt-4 text-sm text-amber-700">
                    Your registration is confirmed, but the email could not be
                    delivered. Save your registration ID above.
                  </p>
                ) : confirmation.duplicate ? (
                  <p className="mt-4 text-sm text-slate-600">
                    This registration was already received.
                  </p>
                ) : null}
              </div>
            ) : !form ? (
              <p className="text-sm text-slate-500">
                Registration is not configured yet.
              </p>
            ) : !ticketId ? (
              <p className="text-sm text-slate-500">
                Select a ticket to continue.
              </p>
            ) : (
              <DynamicFormRenderer
                fields={form.fields}
                submitLabel={form.submitLabel}
                onSubmit={(values) => {
                  const normalizedField = (field: (typeof form.fields)[number]) =>
                    `${field.key} ${field.label}`.toLowerCase();
                  const nameField =
                    form.fields.find((field) =>
                      ["full_name", "name"].includes(field.key),
                    ) ??
                    form.fields.find((field) =>
                      /\b(full[\s_-]*)?name\b/.test(normalizedField(field)),
                    );
                  const emailField = form.fields.find(
                    (field) => field.key === "email",
                  ) ??
                    form.fields.find(
                    (field) =>
                      field.type === "email" ||
                      /\bemail\b/.test(normalizedField(field)),
                    );
                  const phoneField = form.fields.find(
                    (field) => field.key === "phone",
                  ) ??
                    form.fields.find(
                    (field) =>
                      field.type === "phone" ||
                      /\bphone\b/.test(normalizedField(field)),
                    );
                  const nameValue = nameField
                    ? values[nameField.key]
                    : undefined;
                  const emailValue = emailField
                    ? values[emailField.key]
                    : undefined;
                  const phoneValue = phoneField
                    ? values[phoneField.key]
                    : undefined;
                  const name =
                    typeof nameValue === "string" ? nameValue.trim() : "";
                  const email =
                    typeof emailValue === "string"
                      ? emailValue.trim()
                      : "";
                  const phone =
                    typeof phoneValue === "string" ? phoneValue.trim() : "";
                  registration.mutate(
                    {
                      payload: {
                        participant: {
                          name,
                          email,
                          ...(phone ? { phone } : {}),
                        },
                        ticketCategoryId: ticketId,
                        answers: values,
                      },
                      submissionKey: crypto.randomUUID(),
                    },
                    {
                      onSuccess: (result) =>
                        setConfirmation({
                          id: result.registrationId,
                          message: form.confirmationMessage,
                          email,
                          emailSent: result.emailSent,
                          duplicate: result.duplicate,
                          ticketCategoryId: ticketId,
                        }),
                    },
                  );
                }}
              />
            )}
            {registration.isError ? (
              <p className="mt-4 text-sm text-red-600">
                {registration.error instanceof Error
                  ? registration.error.message
                  : "Registration could not be completed."}
              </p>
            ) : null}
            <Button
              className="mt-5"
              disabled={registration.isPending}
              onClick={() =>
                document
                  .getElementById("registration")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Register now
            </Button>
          </div>
        </section>
      </div>
  );
};
