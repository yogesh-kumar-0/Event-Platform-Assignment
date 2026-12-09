import { model, Schema } from 'mongoose'
import type { ObjectId, UserRole } from '../types/models.js'

export interface UserDocument {
  organizationId?: ObjectId
  name: string
  email: string
  phone?: string
  passwordHash?: string
  googleId?: string
  role: UserRole
  emailVerified: boolean
  profileCompleted: boolean
  isActive: boolean
  lastLoginAt?: Date
  createdAt: Date
  updatedAt: Date
}

const userSchema = new Schema<UserDocument>({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', index: true },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { type: String, trim: true, maxlength: 30 },
  passwordHash: { type: String, select: false },
  googleId: { type: String, unique: true, sparse: true, select: false },
  role: { type: String, enum: ['owner', 'admin', 'member'], default: 'owner' },
  emailVerified: { type: Boolean, default: false },
  profileCompleted: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  lastLoginAt: Date,
}, { timestamps: true })

userSchema.index({ organizationId: 1, role: 1 })
export const UserModel = model<UserDocument>('User', userSchema)
