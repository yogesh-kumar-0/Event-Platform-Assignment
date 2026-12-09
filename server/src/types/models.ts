import type { Types } from 'mongoose'

export type ObjectId = Types.ObjectId

export type EventStatus = 'draft' | 'published' | 'cancelled' | 'completed'
export type UserRole = 'owner' | 'admin' | 'member'
export type StorageProvider = 'local' | 'cloudinary'

export interface LandingPageSection {
  type: 'hero' | 'text' | 'image' | 'schedule' | 'location' | 'cta' | 'faq'
  order: number
  heading?: string
  body?: string
  imageAssetId?: ObjectId
  cta?: { label: string; url: string }
  items?: Array<{ question: string; answer: string }>
}

export interface FormFieldOption { label: string; value: string }

export interface FormField {
  key: string
  label: string
  type: 'text' | 'email' | 'phone' | 'number' | 'date' | 'select' | 'radio' | 'checkbox' | 'textarea'
  required: boolean
  order: number
  placeholder?: string
  options?: FormFieldOption[]
  validation?: { min?: number; max?: number; pattern?: string }
}

export interface RegistrationAnswer {
  fieldKey: string
  label: string
  value: unknown
}
