import bcrypt from "bcrypt";
import { Types } from "mongoose";
import { env } from "../config/env.js";
import { EventModel } from "../models/event.model.js";
import { OrganizationModel } from "../models/organization.model.js";
import { RegistrationModel } from "../models/registration.model.js";
import { UserModel } from "../models/user.model.js";
import { HttpError } from "../utils/http-error.js";
import {
  consumeOtpChallenge,
  issueAdminLoginOtp,
  resendAdminLoginOtp,
} from "./auth.service.js";

const BCRYPT_ROUNDS = 12;

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const ensurePlatformAdmin = async (): Promise<void> => {
  if (!env.platformAdminEmail) return;

  const existing = await UserModel.findOne({
    email: env.platformAdminEmail,
  }).select("role");
  if (existing) {
    if (existing.role !== "platform_admin")
      throw new Error(
        "PLATFORM_ADMIN_EMAIL belongs to a non-platform-admin account",
      );
    return;
  }
  if (!env.platformAdminPassword)
    throw new Error(
      "PLATFORM_ADMIN_PASSWORD is required to bootstrap the configured platform administrator",
    );
  if (env.platformAdminPassword.length < 16)
    throw new Error(
      "PLATFORM_ADMIN_PASSWORD must contain at least 16 characters when bootstrapping a platform administrator",
    );

  const passwordHash = await bcrypt.hash(
    env.platformAdminPassword,
    BCRYPT_ROUNDS,
  );
  try {
    await UserModel.create({
      name: "Platform Administrator",
      email: env.platformAdminEmail,
      passwordHash,
      role: "platform_admin",
      emailVerified: true,
      profileCompleted: true,
      isActive: true,
    });
  } catch (error) {
    const concurrentAdmin = await UserModel.findOne({
      email: env.platformAdminEmail,
    }).select("role");
    if (concurrentAdmin?.role === "platform_admin") return;
    throw error;
  }
};

export const loginPlatformAdmin = async (
  emailInput: string,
  password: string,
): Promise<void> => {
  const user = await verifyPlatformAdminCredentials(emailInput, password);
  await issueAdminLoginOtp(user._id, user.email);
};

const verifyPlatformAdminCredentials = async (
  emailInput: string,
  password: string,
) => {
  if (!env.platformAdminEmail)
    throw new HttpError(503, "Platform administrator login is not configured");
  if (emailInput.toLowerCase() !== env.platformAdminEmail)
    throw new HttpError(401, "Invalid administrator email or password");
  const user = await UserModel.findOne({
    email: env.platformAdminEmail,
    role: "platform_admin",
  }).select("+passwordHash");
  if (
    !user?.passwordHash ||
    !(await bcrypt.compare(password, user.passwordHash))
  )
    throw new HttpError(401, "Invalid administrator email or password");
  if (!user.isActive)
    throw new HttpError(403, "This administrator account is inactive");
  return user;
};

export const resendPlatformAdminOtp = async (
  emailInput: string,
  password: string,
): Promise<void> => {
  const user = await verifyPlatformAdminCredentials(emailInput, password);
  await resendAdminLoginOtp(user._id, user.email);
};

export const verifyPlatformAdminOtp = async (
  otp: string,
): Promise<{ id: string; email: string }> => {
  if (!env.platformAdminEmail)
    throw new HttpError(503, "Platform administrator login is not configured");
  const user = await UserModel.findOne({
    email: env.platformAdminEmail,
    role: "platform_admin",
    isActive: true,
  });
  if (!user) throw new HttpError(401, "Invalid administrator sign-in request");
  await consumeOtpChallenge(
    user._id,
    "admin_login",
    otp,
    "The administrator sign-in code is invalid or expired",
  );
  await UserModel.updateOne(
    { _id: user._id },
    { $set: { lastLoginAt: new Date() } },
  );
  return { id: user.id, email: user.email };
};

export const getPlatformAdmin = async (userId: string) => {
  const user = await UserModel.findOne({
    _id: userId,
    email: env.platformAdminEmail,
    role: "platform_admin",
    isActive: true,
  })
    .select("name email")
    .lean();
  if (!user) throw new HttpError(403, "Platform administrator access required");
  return { userId: String(user._id), name: user.name, email: user.email };
};

export const getOverview = async () => {
  const [
    totalOrganizations,
    activeOrganizations,
    totalEvents,
    publishedEvents,
    totalRegistrations,
  ] = await Promise.all([
    OrganizationModel.countDocuments(),
    OrganizationModel.countDocuments({ isActive: true }),
    EventModel.countDocuments(),
    EventModel.countDocuments({ status: "published" }),
    RegistrationModel.countDocuments(),
  ]);
  return {
    totalOrganizations,
    activeOrganizations,
    totalEvents,
    publishedEvents,
    totalRegistrations,
  };
};

export interface AdminListQuery {
  page: number;
  pageSize: number;
  search: string;
  status?: "all" | "active" | "inactive";
}

const pagination = (
  query: Pick<AdminListQuery, "page" | "pageSize">,
  total: number,
) => ({
  page: query.page,
  pageSize: query.pageSize,
  total,
  pages: Math.max(1, Math.ceil(total / query.pageSize)),
});

export const listOrganizations = async (query: AdminListQuery) => {
  const filter: Record<string, unknown> = {};
  const search = query.search.trim();
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { name: pattern },
      { slug: pattern },
      { contactEmail: pattern },
    ];
  }
  if (query.status === "active") filter.isActive = true;
  if (query.status === "inactive") filter.isActive = false;

  const [organizations, total] = await Promise.all([
    OrganizationModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.pageSize)
      .limit(query.pageSize)
      .lean(),
    OrganizationModel.countDocuments(filter),
  ]);
  const owners = organizations.length
    ? await UserModel.find({
        _id: { $in: organizations.map((organization) => organization.ownerId) },
      })
        .select("name email")
        .lean()
    : [];
  const ownersById = new Map(owners.map((owner) => [String(owner._id), owner]));

  return {
    items: organizations.map((organization) => {
      const owner = ownersById.get(String(organization.ownerId));
      return {
        _id: String(organization._id),
        name: organization.name,
        slug: organization.slug,
        contactEmail: organization.contactEmail,
        isActive: organization.isActive,
        createdAt: organization.createdAt,
        owner: owner ? { name: owner.name, email: owner.email } : null,
      };
    }),
    pagination: pagination(query, total),
  };
};

export const setOrganizationActive = async (
  organizationId: string,
  isActive: boolean,
  adminId: string,
) => {
  if (!Types.ObjectId.isValid(organizationId))
    throw new HttpError(400, "Invalid organization ID");
  const organization = await OrganizationModel.findByIdAndUpdate(
    organizationId,
    {
      $set: {
        isActive,
        platformStatusUpdatedAt: new Date(),
        platformStatusUpdatedBy: new Types.ObjectId(adminId),
      },
    },
    { returnDocument: "after", runValidators: true },
  )
    .select("name isActive")
    .lean();
  if (!organization) throw new HttpError(404, "Organization not found");
  return {
    _id: String(organization._id),
    name: organization.name,
    isActive: organization.isActive,
  };
};

export const listEvents = async (
  query: Omit<AdminListQuery, "status"> & {
    status?: "all" | "draft" | "published" | "cancelled" | "completed";
  },
) => {
  const filter: Record<string, unknown> = {};
  const search = query.search.trim();
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { title: pattern },
      { slug: pattern },
      { category: pattern },
    ];
  }
  if (query.status && query.status !== "all") filter.status = query.status;

  const [events, total] = await Promise.all([
    EventModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.pageSize)
      .limit(query.pageSize)
      .lean(),
    EventModel.countDocuments(filter),
  ]);
  const organizations = events.length
    ? await OrganizationModel.find({
        _id: { $in: events.map((event) => event.organizationId) },
      })
        .select("name isActive")
        .lean()
    : [];
  const organizationsById = new Map(
    organizations.map((organization) => [String(organization._id), organization]),
  );

  return {
    items: events.map((event) => {
      const organization = organizationsById.get(String(event.organizationId));
      return {
        _id: String(event._id),
        title: event.title,
        slug: event.slug,
        status: event.status,
        startsAt: event.startsAt,
        createdAt: event.createdAt,
        capacity: event.capacity,
        registeredCount: event.registeredCount,
        remainingSeats: Math.max(0, event.capacity - event.registeredCount),
        organization: organization
          ? {
              name: organization.name,
              isActive: organization.isActive,
            }
          : null,
        moderation: event.moderation
          ? {
              reason: event.moderation.reason,
              takenDownAt: event.moderation.takenDownAt,
            }
          : null,
      };
    }),
    pagination: pagination(query, total),
  };
};

export const takeDownEvent = async (
  eventId: string,
  reason: string,
  adminId: string,
) => {
  if (!Types.ObjectId.isValid(eventId))
    throw new HttpError(400, "Invalid event ID");
  const event = await EventModel.findById(eventId);
  if (!event) throw new HttpError(404, "Event not found");
  if (event.moderation?.takenDownAt)
    throw new HttpError(409, "This event has already been taken down");

  event.status = "cancelled";
  event.registrationsOpen = false;
  event.moderation = {
    reason,
    takenDownAt: new Date(),
    takenDownBy: new Types.ObjectId(adminId),
  };
  await event.save();
  return {
    _id: event.id,
    title: event.title,
    status: event.status,
    registrationsOpen: event.registrationsOpen,
    moderation: event.moderation,
  };
};
