import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.js'
import { signAuthToken, verifyAuthToken } from '../src/utils/auth-token.js'
import { createOtp, hashSecret } from '../src/utils/crypto.js'
import { signupSchema, otpSchema } from '../src/validators/auth.validators.js'

describe('authentication foundation', () => {
  it('generates a six-digit OTP and stores only its digestable representation', () => {
    const otp = createOtp()
    expect(otp).toMatch(/^\d{6}$/)
    expect(hashSecret(otp)).not.toBe(otp)
  })

  it('signs and verifies scoped JWT payloads', () => {
    const token = signAuthToken({ sub: 'user-id', sid: 'session-id', purpose: 'access' }, '5m')
    expect(verifyAuthToken(token)).toMatchObject({ sub: 'user-id', sid: 'session-id', purpose: 'access' })
  })

  it('rejects malformed auth inputs', () => {
    expect(otpSchema.safeParse({ email: 'invalid', otp: '12' }).success).toBe(false)
    expect(signupSchema.safeParse({ organizationName: 'Acme', email: 'owner@example.com', password: 'short' }).success).toBe(false)
  })

  it('exposes the API health endpoint without requiring authentication', async () => {
    const response = await request(app).get('/api/health')
    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({ success: true, service: 'event-platform-api' })
  })
})
