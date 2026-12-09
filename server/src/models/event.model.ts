import { model, Schema } from 'mongoose'
import type { EventStatus, ObjectId } from '../types/models.js'

export interface EventDocument {
  organizationId: ObjectId
  createdBy: ObjectId
  title: string
  slug: string
  summary?: string
  description?: string
  status: EventStatus
  startsAt: Date
  endsAt: Date
  timezone: string
  venue?: { name?: string; address?: string; city?: string; country?: string; onlineUrl?: string }
  capacity: number
  registeredCount: number
  bannerAssetId?: ObjectId
  publishedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const eventSchema = new Schema<EventDocument>({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 180 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  summary: { type: String, trim: true, maxlength: 500 },
  description: { type: String, trim: true, maxlength: 20_000 },
  status: { type: String, enum: ['draft', 'published', 'cancelled', 'completed'], default: 'draft', index: true },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  timezone: { type: String, required: true, default: 'UTC' },
  venue: { name: String, address: String, city: String, country: String, onlineUrl: String },
  capacity: { type: Number, required: true, min: 1 },
  registeredCount: { type: Number, min: 0, default: 0 },
  bannerAssetId: { type: Schema.Types.ObjectId, ref: 'UploadedAsset' },
  publishedAt: Date,
}, { timestamps: true })

eventSchema.index({ organizationId: 1, status: 1, startsAt: 1 })
eventSchema.index({ organizationId: 1, createdAt: -1 })
eventSchema.pre('validate', function () {
  if (this.endsAt <= this.startsAt) this.invalidate('endsAt', 'Event end must be after event start')
  if (this.registeredCount > this.capacity) this.invalidate('registeredCount', 'Registered count cannot exceed capacity')
})

export const EventModel = model<EventDocument>('Event', eventSchema)
