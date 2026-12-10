import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  useForm,
  useWatch,
  type FieldErrors,
  type UseFormRegisterReturn,
} from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { FormField } from "../components/ui/form-field";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { ErrorState, LoadingState } from "../components/ui/states";
import {
  useCreateEvent,
  useDeleteEvent,
  useEvent,
  useSetEventPublishing,
  useUpdateEvent,
} from "../hooks/use-events";
import {
  useCreateTicket,
  useDeleteTicket,
  useTicketCategories,
} from "../hooks/use-ticket-categories";
import {
  useRegistrationForm,
  useSaveRegistrationForm,
} from "../hooks/use-registration-form";
import { useEventPage, useSaveEventPage } from "../hooks/use-event-page";
import { RegistrationFormStep } from "../features/registration-form/registration-form-step";
import { LandingPageStep } from "../features/event-page/landing-page-step";
import { OrganizationDashboardLayout } from "../layouts/organization-dashboard-layout";
import { resolveAssetUrl, uploadAsset } from "../services/asset.service";
import { updateEvent } from "../services/event.service";
import type { TicketCategoryPayload } from "../services/ticket-category.service";
import type { EventPageConfig } from "../types/event-page";
import type { RegistrationFormDefinition } from "../types/registration-form";

const eventFormSchema = z
  .object({
    title: z.string().trim().min(2, "Enter an event name").max(180),
    description: z.string().max(20_000).optional(),
    category: z.string().trim().min(2, "Choose a category"),
    startDate: z.string().min(1, "Choose a start date"),
    endDate: z.string().min(1, "Choose an end date"),
    startTime: z.string().min(1, "Choose a start time"),
    endTime: z.string().min(1, "Choose an end time"),
    locationType: z.enum(["online", "offline"]),
    venueName: z.string().max(180).optional(),
    address: z.string().max(240).optional(),
    onlineUrl: z
      .string()
      .url("Enter a valid online URL")
      .optional()
      .or(z.literal("")),
    organizer: z.string().trim().min(2, "Enter the organizer name"),
    contactEmail: z.string().email("Enter a valid contact email"),
    contactPhone: z.string().max(30).optional(),
    capacity: z
      .number()
      .int()
      .min(1, "Capacity must be at least 1")
      .max(1_000_000),
    banner: z.custom<FileList>().optional(),
    logo: z.custom<FileList>().optional(),
  })
  .superRefine((values, ctx) => {
    if (
      values.startDate &&
      values.endDate &&
      values.startTime &&
      values.endTime &&
      new Date(`${values.endDate}T${values.endTime}`) <=
        new Date(`${values.startDate}T${values.startTime}`)
    )
      ctx.addIssue({
        code: "custom",
        path: values.endDate < values.startDate ? ["endDate"] : ["endTime"],
        message: "Event end must be after its start",
      });
    if (values.locationType === "offline" && !values.venueName?.trim())
      ctx.addIssue({
        code: "custom",
        path: ["venueName"],
        message: "Enter the venue name",
      });
    if (values.locationType === "online" && !values.onlineUrl)
      ctx.addIssue({
        code: "custom",
        path: ["onlineUrl"],
        message: "Enter the online event URL",
      });
  });

type EventFormValues = z.infer<typeof eventFormSchema>;
const defaultValues: EventFormValues = {
  title: "",
  description: "",
  category: "",
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",
  locationType: "offline",
  venueName: "",
  address: "",
  onlineUrl: "",
  organizer: "",
  contactEmail: "",
  contactPhone: "",
  capacity: 100,
};
const steps = [
  {
    label: "Basic details",
    fields: ["title", "description", "category"] as const,
  },
  {
    label: "Schedule",
    fields: ["startDate", "endDate", "startTime", "endTime"] as const,
  },
  {
    label: "Location",
    fields: [
      "locationType",
      "venueName",
      "address",
      "onlineUrl",
      "organizer",
      "contactEmail",
      "contactPhone",
    ] as const,
  },
  { label: "Media", fields: ["banner", "logo", "capacity"] as const },
  { label: "Landing page", fields: [] as const },
  { label: "Registration form", fields: [] as const },
  { label: "Ticket categories", fields: [] as const },
];
const MEDIA_STEP = steps.findIndex((item) => item.label === "Media");
const LANDING_PAGE_STEP = steps.findIndex(
  (item) => item.label === "Landing page",
);
const REGISTRATION_FORM_STEP = steps.findIndex(
  (item) => item.label === "Registration form",
);
const TICKETS_STEP = steps.findIndex(
  (item) => item.label === "Ticket categories",
);
const emptyTicketDraft: Omit<TicketCategoryPayload, "capacity"> & {
  capacity: string;
} = { name: "", description: "", capacity: "", status: "active" };

const errorMessage = (
  errors: FieldErrors<EventFormValues>,
  field: keyof EventFormValues,
) => {
  const message = errors[field]?.message;
  return typeof message === "string" ? message : undefined;
};
const filePreview = (files?: FileList) =>
  files?.[0] ? URL.createObjectURL(files[0]) : undefined;
const localDateTimeParts = (value: string) => {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  const local = date.toISOString();
  return { date: local.slice(0, 10), time: local.slice(11, 16) };
};

export const EventEditorPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const existing = useEvent(eventId);
  const create = useCreateEvent();
  const update = useUpdateEvent(eventId ?? "");
  const publishing = useSetEventPublishing(eventId ?? "");
  const remove = useDeleteEvent();
  const [step, setStep] = useState(0);
  const [bannerPreview, setBannerPreview] = useState<string>();
  const [logoPreview, setLogoPreview] = useState<string>();
  const [createdEventId, setCreatedEventId] = useState<string>();
  const activeEventId = eventId ?? createdEventId;
  const ticketEvent = useEvent(activeEventId);
  const ticketCategories = useTicketCategories(activeEventId);
  const eventPageQuery = useEventPage(activeEventId);
  const saveEventPage = useSaveEventPage(activeEventId ?? "");
  const registrationFormQuery = useRegistrationForm(activeEventId);
  const saveRegistrationForm = useSaveRegistrationForm(activeEventId ?? "");
  const createTicket = useCreateTicket(activeEventId ?? "");
  const deleteTicket = useDeleteTicket(activeEventId ?? "");
  const [ticketDraft, setTicketDraft] = useState(emptyTicketDraft);
  const [ticketError, setTicketError] = useState<string>();
  const [isLandingPageUploading, setIsLandingPageUploading] = useState(false);
  const [registrationFormDraft, setRegistrationFormDraft] =
    useState<RegistrationFormDefinition>();
  const [landingPageDraft, setLandingPageDraft] = useState<EventPageConfig>();
  const [uploadedAssets, setUploadedAssets] = useState<{
    bannerAssetId?: string;
    logoAssetId?: string;
  }>({});
  const [saveError, setSaveError] = useState<string>();
  const [linkCopied, setLinkCopied] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const advancingRef = useRef(false);
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    reset,
    control,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues,
    mode: "onBlur",
  });
  useEffect(() => {
    if (!existing.data) return;
    const starts = localDateTimeParts(existing.data.startsAt);
    const ends = localDateTimeParts(existing.data.endsAt);
    reset({
      ...defaultValues,
      title: existing.data.title,
      description: existing.data.description ?? "",
      category: existing.data.category,
      startDate: starts.date,
      endDate: ends.date,
      startTime: starts.time,
      endTime: ends.time,
      locationType: existing.data.locationType,
      venueName: existing.data.venue?.name ?? "",
      address: existing.data.venue?.address ?? "",
      onlineUrl: existing.data.venue?.onlineUrl ?? "",
      organizer: existing.data.organizer,
      contactEmail: existing.data.contactEmail,
      contactPhone: existing.data.contactPhone ?? "",
      capacity: existing.data.capacity,
    });
  }, [existing.data, reset]);
  useEffect(
    () => () => {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    },
    [bannerPreview, logoPreview],
  );
  useEffect(() => {
    if (!advancingRef.current) return;
    advancingRef.current = false;
    setIsAdvancing(false);
  }, [step]);
  const locationType = useWatch({ control, name: "locationType" });
  const startDate = useWatch({ control, name: "startDate" });
  const landingPageConfig = landingPageDraft ?? eventPageQuery.data;
  const registrationForm =
    registrationFormDraft ?? registrationFormQuery.data;
  const activeTicketCount =
    ticketCategories.data?.filter((ticket) => ticket.status === "active")
      .length ?? 0;
  const allocatedTicketCapacity =
    ticketCategories.data
      ?.filter((ticket) => ticket.status === "active")
      .reduce((total, ticket) => total + ticket.capacity, 0) ?? 0;
  const remainingTicketCapacity = Math.max(
    0,
    (ticketEvent.data?.capacity ?? 0) - allocatedTicketCapacity,
  );
  const saveEventAndMedia = async () => {
    setSaveError(undefined);
    const values = getValues();
    const payload = {
      title: values.title,
      description: values.description || undefined,
      category: values.category,
      startsAt: new Date(
        `${values.startDate}T${values.startTime}`,
      ).toISOString(),
      endsAt: new Date(`${values.endDate}T${values.endTime}`).toISOString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      locationType: values.locationType,
      venue: {
        name: values.venueName || undefined,
        address: values.address || undefined,
        onlineUrl: values.onlineUrl || undefined,
      },
      organizer: values.organizer,
      contactEmail: values.contactEmail,
      contactPhone: values.contactPhone || undefined,
      capacity: values.capacity,
    };
    try {
      const saved = eventId
        ? await update.mutateAsync(payload)
        : createdEventId
          ? await updateEvent(createdEventId, payload)
          : await create.mutateAsync({ ...payload, status: "draft" });
      if (!eventId && !createdEventId) setCreatedEventId(saved._id);
      const bannerFile = values.banner?.[0];
      const logoFile = values.logo?.[0];
      let assets = { ...uploadedAssets };
      if (bannerFile && !assets.bannerAssetId) {
        assets = {
          ...assets,
          bannerAssetId: (
            await uploadAsset(bannerFile, `events/${saved._id}/banner`)
          )._id,
        };
        setUploadedAssets(assets);
      }
      if (logoFile && !assets.logoAssetId) {
        assets = {
          ...assets,
          logoAssetId: (await uploadAsset(logoFile, `events/${saved._id}/logo`))
            ._id,
        };
        setUploadedAssets(assets);
      }
      const assetPatch = {
        ...(assets.bannerAssetId
          ? { bannerAssetId: assets.bannerAssetId }
          : {}),
        ...(assets.logoAssetId ? { logoAssetId: assets.logoAssetId } : {}),
      };
      if (assetPatch.bannerAssetId || assetPatch.logoAssetId)
        await updateEvent(saved._id, assetPatch);
      return true;
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "The event could not be saved.",
      );
      return false;
    }
  };
  const saveRegistrationFormStep = async () => {
    if (!activeEventId) {
      setSaveError("Save the event details in the Media step first.");
      return false;
    }
    if (registrationFormQuery.isError) {
      setSaveError(registrationFormQuery.error.message);
      return false;
    }
    if (!registrationForm) {
      setSaveError("Wait for the registration form to finish loading.");
      return false;
    }
    setSaveError(undefined);
    try {
      const saved = await saveRegistrationForm.mutateAsync({
        fields: registrationForm.fields,
        submitLabel: registrationForm.submitLabel,
        confirmationMessage: registrationForm.confirmationMessage,
      });
      setRegistrationFormDraft(saved);
      return true;
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "The registration form could not be saved.",
      );
      return false;
    }
  };
  const saveLandingPageStep = async () => {
    if (isLandingPageUploading) {
      setSaveError("Wait for the landing page image upload to finish.");
      return false;
    }
    if (!activeEventId) {
      setSaveError("Save the event details in the Media step first.");
      return false;
    }
    if (eventPageQuery.isError) {
      setSaveError(eventPageQuery.error.message);
      return false;
    }
    if (!landingPageConfig) {
      setSaveError("Wait for the landing page to finish loading.");
      return false;
    }
    setSaveError(undefined);
    try {
      const saved = await saveEventPage.mutateAsync({
        template: landingPageConfig.template,
        theme: landingPageConfig.theme,
        sections: landingPageConfig.sections,
      });
      setLandingPageDraft(saved);
      return true;
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "The landing page could not be saved.",
      );
      return false;
    }
  };
  const advanceStep = async () => {
    if (advancingRef.current || step >= steps.length - 1) return;
    advancingRef.current = true;
    setIsAdvancing(true);
    let movedForward = false;
    try {
      const fields = steps[step].fields;
      const isValid = fields.length === 0 || (await trigger(fields));
      const mediaSaved =
        step !== MEDIA_STEP || (isValid && (await saveEventAndMedia()));
      const landingPageSaved =
        step !== LANDING_PAGE_STEP ||
        (isValid && (await saveLandingPageStep()));
      const formSaved =
        step !== REGISTRATION_FORM_STEP ||
        (isValid && (await saveRegistrationFormStep()));
      if (isValid && mediaSaved && landingPageSaved && formSaved) {
        movedForward = true;
        setStep((value) => Math.min(value + 1, steps.length - 1));
      }
    } finally {
      if (!movedForward) {
        advancingRef.current = false;
        setIsAdvancing(false);
      }
    }
  };
  const copyPublicLink = async (slug: string) => {
    try {
      if (!navigator.clipboard)
        throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(
        `${window.location.origin}/event/${slug}`,
      );
      setLinkCopied(true);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Could not copy the event link.",
      );
    }
  };
  const addTicketCategory = async () => {
    const name = ticketDraft.name.trim();
    const capacity = Number(ticketDraft.capacity);
    if (!activeEventId) {
      setTicketError("Save the event details in the Media step first.");
      return;
    }
    if (name.length < 2) {
      setTicketError("Enter a category name with at least 2 characters.");
      return;
    }
    if (!Number.isInteger(capacity) || capacity < 1) {
      setTicketError("Choose a whole number of tickets greater than zero.");
      return;
    }
    if (capacity > remainingTicketCapacity) {
      setTicketError(
        `This event has only ${remainingTicketCapacity} unallocated seats.`,
      );
      return;
    }
    setTicketError(undefined);
    try {
      await createTicket.mutateAsync({
        ...ticketDraft,
        name,
        description: ticketDraft.description?.trim() || undefined,
        capacity,
      });
      setTicketDraft(emptyTicketDraft);
    } catch (error) {
      setTicketError(
        error instanceof Error
          ? error.message
          : "The ticket category could not be added.",
      );
    }
  };
  const removeTicketCategory = async (ticketId: string) => {
    setTicketError(undefined);
    try {
      await deleteTicket.mutateAsync(ticketId);
    } catch (error) {
      setTicketError(
        error instanceof Error
          ? error.message
          : "The ticket category could not be deleted.",
      );
    }
  };
  const finishEventSetup = () => {
    if (step !== TICKETS_STEP || !activeEventId) {
      setSaveError("Complete the Media step before finishing event setup.");
      return;
    }
    if (ticketCategories.isError) {
      setTicketError(ticketCategories.error.message);
      return;
    }
    if (activeTicketCount === 0) {
      setTicketError("Add at least one ticket category to finish setup.");
      return;
    }
    navigate("/dashboard/events");
  };
  if (existing.isLoading)
    return (
      <OrganizationDashboardLayout>
        <LoadingState />
      </OrganizationDashboardLayout>
    );
  if (existing.isError)
    return (
      <OrganizationDashboardLayout>
        <ErrorState
          message={existing.error.message}
          onRetry={() => void existing.refetch()}
        />
      </OrganizationDashboardLayout>
    );
  const mutation = eventId ? update : create;
  return (
    <OrganizationDashboardLayout>
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Link
            to="/dashboard/events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to events
          </Link>
          <div className="mt-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
                {eventId ? "Edit event" : "New event"}
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-950">
                {eventId ? "Update event details" : "Create an event"}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Save a draft now and keep refining it before publishing.
              </p>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Badge
                tone={
                  existing.data?.status === "published"
                    ? "green"
                    : existing.data?.status === "cancelled"
                      ? "neutral"
                      : "amber"
                }
              >
                {existing.data?.status ?? "Draft"}
              </Badge>
              {eventId ? (
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      void publishing.mutateAsync(
                        existing.data?.status === "published"
                          ? "unpublish"
                          : "publish",
                      )
                    }
                  >
                    {existing.data?.status === "published"
                      ? "Unpublish"
                      : "Publish"}
                  </Button>
                  <Button asChild size="sm" variant="secondary">
                    <Link to={`/dashboard/events/${eventId}/participants`}>
                      Participants
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Delete this event? This cannot be undone.",
                        )
                      )
                        void remove
                          .mutateAsync(eventId)
                          .then(() => navigate("/dashboard/events"));
                    }}
                  >
                    Delete
                  </Button>
                </>
              ) : null}
            </div>
          </div>
          {eventId && existing.data ? (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <Button asChild size="sm" variant="secondary">
                <Link to={`/dashboard/events/${eventId}/page`}>
                  Landing page
                </Link>
              </Button>
              <Button asChild size="sm" variant="secondary">
                <Link to={`/dashboard/events/${eventId}/form`}>
                  Registration form
                </Link>
              </Button>
              <Button asChild size="sm" variant="secondary">
                <Link to={`/dashboard/events/${eventId}/tickets`}>
                  Ticket categories
                </Link>
              </Button>
              {existing.data.status === "published" ? (
                <>
                  <Button asChild size="sm" variant="secondary">
                    <a
                      href={`${window.location.origin}/event/${existing.data.slug}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink size={15} />
                      View public event
                    </a>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void copyPublicLink(existing.data.slug)}
                  >
                    <Copy size={15} />
                    {linkCopied ? "Link copied" : "Copy public link"}
                  </Button>
                </>
              ) : (
                <span className="text-xs text-slate-500">
                  Publish the event to activate its public link:{" "}
                  <code>/event/{existing.data.slug}</code>
                </span>
              )}
            </div>
          ) : null}
        </div>
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {steps.map((item, index) => (
            <div key={item.label} className="min-w-0">
              <div
                className={`h-1.5 rounded-full ${index <= step ? "bg-blue-600" : "bg-slate-200"}`}
              />
              <p
                className={`mt-2 truncate text-xs font-semibold ${index === step ? "text-blue-700" : "text-slate-500"}`}
              >
                {index + 1}. {item.label}
              </p>
            </div>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            if (step < steps.length - 1) {
              event.preventDefault();
              void advanceStep();
              return;
            }
            void handleSubmit(finishEventSetup)(event);
          }}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <div hidden={step !== 0}>
            <BasicStep register={register} errors={errors} />
          </div>
          <div hidden={step !== 1}>
            <ScheduleStep
              register={register}
              errors={errors}
              startDate={startDate}
            />
          </div>
          <div hidden={step !== 2}>
            <LocationStep
              register={register}
              errors={errors}
              locationType={locationType}
            />
          </div>
          <div hidden={step !== MEDIA_STEP}>
            <MediaStep
              register={register}
              errors={errors}
              bannerPreview={bannerPreview}
              logoPreview={logoPreview}
              existingBanner={existing.data?.bannerUrl}
              existingLogo={existing.data?.logoUrl}
              setBannerPreview={(value) => {
                setBannerPreview(value);
                setUploadedAssets((assets) => ({
                  ...assets,
                  bannerAssetId: undefined,
                }));
              }}
              setLogoPreview={(value) => {
                setLogoPreview(value);
                setUploadedAssets((assets) => ({
                  ...assets,
                  logoAssetId: undefined,
                }));
              }}
            />
          </div>
          <div hidden={step !== LANDING_PAGE_STEP}>
            <LandingPageStep
              event={ticketEvent.data}
              config={landingPageConfig}
              isLoading={eventPageQuery.isPending || ticketEvent.isPending}
              error={
                eventPageQuery.isError
                  ? eventPageQuery.error.message
                  : ticketEvent.isError
                    ? ticketEvent.error.message
                    : undefined
              }
              onRetry={() => {
                void eventPageQuery.refetch();
                void ticketEvent.refetch();
              }}
              onBusyChange={setIsLandingPageUploading}
              onChange={(config) => {
                setLandingPageDraft(config);
                setSaveError(undefined);
              }}
            />
          </div>
          <div hidden={step !== REGISTRATION_FORM_STEP}>
            <RegistrationFormStep
              form={registrationForm}
              isLoading={registrationFormQuery.isPending}
              error={
                registrationFormQuery.isError
                  ? registrationFormQuery.error.message
                  : undefined
              }
              onRetry={() => void registrationFormQuery.refetch()}
              onChange={(form) => {
                setRegistrationFormDraft(form);
                setSaveError(undefined);
              }}
            />
          </div>
          <div hidden={step !== TICKETS_STEP}>
            <section className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-navy-950">
                  Choose your ticket categories
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Categories and quantities are set by your organization. No
                  ticket is created automatically.
                </p>
              </div>
              {ticketEvent.isPending || ticketCategories.isPending ? (
                <LoadingState />
              ) : ticketEvent.isError || ticketCategories.isError ? (
                <div
                  role="alert"
                  className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center"
                >
                  <p className="text-sm text-red-700">
                    {ticketEvent.error?.message ??
                      ticketCategories.error?.message ??
                      "Ticket categories could not be loaded."}
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      void ticketEvent.refetch();
                      void ticketCategories.refetch();
                    }}
                  >
                    Try again
                  </Button>
                </div>
              ) : (
                <>
                  <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                    Event capacity: {ticketEvent.data?.capacity ?? 0}. Seats
                    available to allocate: {remainingTicketCapacity}.
                  </div>
                  <div className="space-y-3">
                    {ticketCategories.data?.map((ticket) => (
                      <article
                        key={ticket._id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-slate-900">
                              {ticket.name}
                            </h3>
                            <Badge
                              tone={
                                ticket.status === "active" ? "green" : "neutral"
                              }
                            >
                              {ticket.status}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-slate-500">
                            {ticket.description || "Free registration"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Quantity {ticket.capacity} · {ticket.allocatedCount}{" "}
                            allocated
                          </p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={
                            ticket.allocatedCount > 0 ||
                            deleteTicket.isPending
                          }
                          onClick={() =>
                            void removeTicketCategory(ticket._id)
                          }
                        >
                          Remove
                        </Button>
                      </article>
                    ))}
                    {activeTicketCount === 0 ? (
                      <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
                        Add at least one active category before finishing
                        setup.
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                    <h3 className="font-semibold text-slate-900">
                      Add a category
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField label="Category name" required>
                        <Input
                          value={ticketDraft.name}
                          onChange={(event) =>
                            setTicketDraft({
                              ...ticketDraft,
                              name: event.target.value,
                            })
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              void addTicketCategory();
                            }
                          }}
                          placeholder="General, Student, VIP..."
                          maxLength={100}
                        />
                      </FormField>
                      <FormField label="Quantity" required>
                        <Input
                          type="number"
                          min="1"
                          max={remainingTicketCapacity}
                          value={ticketDraft.capacity}
                          onChange={(event) =>
                            setTicketDraft({
                              ...ticketDraft,
                              capacity: event.target.value,
                            })
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              void addTicketCategory();
                            }
                          }}
                          placeholder="Enter quantity"
                        />
                      </FormField>
                    </div>
                    <FormField label="Description">
                      <Textarea
                        value={ticketDraft.description}
                        onChange={(event) =>
                          setTicketDraft({
                            ...ticketDraft,
                            description: event.target.value,
                          })
                        }
                        placeholder="Optional details for participants"
                        maxLength={500}
                      />
                    </FormField>
                    <Button
                      type="button"
                      disabled={
                        createTicket.isPending ||
                        remainingTicketCapacity === 0
                      }
                      onClick={() => void addTicketCategory()}
                    >
                      {createTicket.isPending
                        ? "Adding category…"
                        : "Add ticket category"}
                    </Button>
                    {ticketError ? (
                      <p role="alert" className="text-sm text-red-600">
                        {ticketError}
                      </p>
                    ) : null}
                  </div>
                </>
              )}
            </section>
          </div>
          {mutation.isError || saveError ? (
            <p
              role="alert"
              className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {saveError ?? mutation.error?.message}
            </p>
          ) : null}
          <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <Button
              type="button"
              variant="ghost"
              disabled={step === 0 || isAdvancing}
              onClick={() => setStep((value) => value - 1)}
            >
              Back
            </Button>
            {step < steps.length - 1 ? (
              <Button
                type="button"
                disabled={
                  isAdvancing ||
                  (step === LANDING_PAGE_STEP &&
                    (eventPageQuery.isPending ||
                      eventPageQuery.isError ||
                      !landingPageConfig ||
                      ticketEvent.isPending ||
                      ticketEvent.isError ||
                      !ticketEvent.data ||
                      isLandingPageUploading)) ||
                  (step === REGISTRATION_FORM_STEP &&
                    (registrationFormQuery.isPending ||
                      registrationFormQuery.isError ||
                      !registrationForm))
                }
                onClick={() => void advanceStep()}
              >
                {isAdvancing
                  ? step === MEDIA_STEP
                    ? "Saving media…"
                    : step === LANDING_PAGE_STEP
                      ? "Saving page…"
                      : step === REGISTRATION_FORM_STEP
                        ? "Saving form…"
                        : "Checking…"
                  : step === MEDIA_STEP
                    ? "Save media & continue"
                    : step === LANDING_PAGE_STEP
                      ? "Save page & continue"
                      : step === REGISTRATION_FORM_STEP
                        ? "Save form & continue"
                        : "Continue"}{" "}
                {!isAdvancing ? <ArrowRight size={16} /> : null}
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={
                  ticketCategories.isPending ||
                  ticketCategories.isError ||
                  activeTicketCount === 0
                }
              >
                <Check size={16} />
                Finish event setup
              </Button>
            )}
          </div>
        </form>
      </div>
    </OrganizationDashboardLayout>
  );
};

type StepProps = {
  register: ReturnType<typeof useForm<EventFormValues>>["register"];
  errors: FieldErrors<EventFormValues>;
};
const BasicStep = ({ register, errors }: StepProps) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-xl font-bold text-navy-950">
        Start with the essentials
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Give participants the context they need before they register.
      </p>
    </div>
    <FormField
      label="Event name"
      required
      error={errorMessage(errors, "title")}
    >
      <Input placeholder="Spring Product Forum" {...register("title")} />
    </FormField>
    <FormField
      label="Category"
      required
      error={errorMessage(errors, "category")}
    >
      <Select {...register("category")}>
        <option value="">Select a category</option>
        <option>Conference</option>
        <option>Workshop</option>
        <option>Networking</option>
        <option>Community</option>
        <option>Other</option>
      </Select>
    </FormField>
    <FormField
      label="Description"
      hint="A short description helps participants understand what to expect."
      error={errorMessage(errors, "description")}
    >
      <Textarea
        placeholder="What is this event about?"
        {...register("description")}
      />
    </FormField>
  </div>
);
const ScheduleStep = ({
  register,
  errors,
  startDate,
}: StepProps & { startDate: string }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-xl font-bold text-navy-950">Choose the schedule</h2>
      <p className="mt-1 text-sm text-slate-500">
        Your local timezone will be used for this draft.
      </p>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField
        label="Start date"
        required
        error={errorMessage(errors, "startDate")}
      >
        <Input type="date" {...register("startDate")} />
      </FormField>
      <FormField
        label="End date"
        required
        error={errorMessage(errors, "endDate")}
      >
        <Input
          type="date"
          min={startDate || undefined}
          {...register("endDate")}
        />
      </FormField>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField
        label="Start time"
        required
        error={errorMessage(errors, "startTime")}
      >
        <Input type="time" {...register("startTime")} />
      </FormField>
      <FormField
        label="End time"
        required
        error={errorMessage(errors, "endTime")}
      >
        <Input type="time" {...register("endTime")} />
      </FormField>
    </div>
  </div>
);
const LocationStep = ({
  register,
  errors,
  locationType,
}: StepProps & { locationType: "online" | "offline" }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-xl font-bold text-navy-950">
        Add location and contact details
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        These details will be available to your event team.
      </p>
    </div>
    <FormField label="Event format" required>
      <Select {...register("locationType")}>
        <option value="offline">In person</option>
        <option value="online">Online</option>
      </Select>
    </FormField>
    {locationType === "offline" ? (
      <>
        <FormField
          label="Venue"
          required
          error={errorMessage(errors, "venueName")}
        >
          <Input placeholder="Main auditorium" {...register("venueName")} />
        </FormField>
        <FormField label="Address" error={errorMessage(errors, "address")}>
          <Input
            placeholder="Street, city and country"
            {...register("address")}
          />
        </FormField>
      </>
    ) : (
      <FormField
        label="Online event URL"
        required
        error={errorMessage(errors, "onlineUrl")}
      >
        <Input
          type="url"
          placeholder="https://meet.example.com/event"
          {...register("onlineUrl")}
        />
      </FormField>
    )}
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField
        label="Organizer"
        required
        error={errorMessage(errors, "organizer")}
      >
        <Input placeholder="Acme Events team" {...register("organizer")} />
      </FormField>
      <FormField
        label="Contact email"
        required
        error={errorMessage(errors, "contactEmail")}
      >
        <Input
          type="email"
          placeholder="events@acme.com"
          {...register("contactEmail")}
        />
      </FormField>
    </div>
    <FormField
      label="Contact phone"
      error={errorMessage(errors, "contactPhone")}
    >
      <Input
        placeholder="Optional phone number"
        {...register("contactPhone")}
      />
    </FormField>
  </div>
);
const MediaStep = ({
  register,
  errors,
  bannerPreview,
  logoPreview,
  existingBanner,
  existingLogo,
  setBannerPreview,
  setLogoPreview,
}: StepProps & {
  bannerPreview?: string;
  logoPreview?: string;
  existingBanner?: string;
  existingLogo?: string;
  setBannerPreview: (value?: string) => void;
  setLogoPreview: (value?: string) => void;
}) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-xl font-bold text-navy-950">Make it recognizable</h2>
      <p className="mt-1 text-sm text-slate-500">
        Choose your event images and capacity here. This step saves the event
        and uploads selected images before ticket categories are set up.
      </p>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <ImagePicker
        label="Banner image"
        preview={bannerPreview ?? existingBanner}
        onChange={setBannerPreview}
        register={register("banner")}
        error={errorMessage(errors, "banner")}
      />
      <ImagePicker
        label="Event logo"
        preview={logoPreview ?? existingLogo}
        onChange={setLogoPreview}
        register={register("logo")}
        error={errorMessage(errors, "logo")}
      />
    </div>
    <FormField
      label="Capacity"
      required
      error={errorMessage(errors, "capacity")}
    >
      <Input
        type="number"
        min="1"
        {...register("capacity", { valueAsNumber: true })}
      />
    </FormField>
  </div>
);
const ImagePicker = ({
  label,
  preview,
  onChange,
  register,
  error,
}: {
  label: string;
  preview?: string;
  onChange: (value?: string) => void;
  register: UseFormRegisterReturn;
  error?: string;
}) => (
  <FormField
    label={label}
    hint="PNG, JPG or WEBP. Files are uploaded when you save the draft."
    error={error}
  >
    <label className="group relative flex aspect-[1/2] cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:border-blue-400">
      {preview ? (
        <img
          src={resolveAssetUrl(preview)}
          alt={`${label} preview`}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="flex flex-col items-center gap-2 text-sm text-slate-500">
          <ImagePlus size={22} />
          Choose image
        </span>
      )}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        {...register}
        onChange={(event) => {
          register.onChange(event);
          const previewUrl = filePreview(event.target.files ?? undefined);
          onChange(previewUrl);
        }}
      />
    </label>
  </FormField>
);
