import { model, Schema } from 'mongoose'
import type { LandingPageSection, ObjectId } from '../types/models.js'

export interface EventPageDocument {
  eventId: ObjectId
  sections: LandingPageSection[]
  seo: { title?: string; description?: string; imageAssetId?: ObjectId }
  version: number
  createdAt: Date
  updatedAt: Date
}

const sectionSchema = new Schema<LandingPageSection>({
  type: { type: String, enum: ['hero', 'text', 'image', 'schedule', 'location', 'cta', 'faq'], required: true },
  order: { type: Number, required: true, min: 0 },
  heading: { type: String, trim: true, maxlength: 200 },
  body: { type: String, trim: true, maxlength: 10_000 },
  imageAssetId: { type: Schema.Types.ObjectId, ref: 'UploadedAsset' },
  cta: { label: { type: String, trim: true, maxlength: 80 }, url: { type: String, trim: true, maxlength: 500 } },
  items: [{ question: { type: String, required: true }, answer: { type: String, required: true } }],
}, { _id: true })

const eventPageSchema = new Schema<EventPageDocument>({
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true, unique: true },
  sections: { type: [sectionSchema], default: [] },
  seo: { title: { type: String, maxlength: 160 }, description: { type: String, maxlength: 320 }, imageAssetId: { type: Schema.Types.ObjectId, ref: 'UploadedAsset' } },
  version: { type: Number, min: 1, default: 1 },
}, { timestamps: true })

eventPageSchema.index({ eventId: 1 })
export const EventPageModel = model<EventPageDocument>('EventPage', eventPageSchema)
