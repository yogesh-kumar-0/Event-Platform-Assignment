import { describe, expect, it } from 'vitest'
import { EventModel } from '../src/models/event.model.js'
import { RegistrationModel } from '../src/models/registration.model.js'
import { TicketCategoryModel } from '../src/models/ticket-category.model.js'

describe('Mongoose model architecture', () => {
  it('rejects events whose end is before their start', async () => {
    const event = new EventModel({
      organizationId: '507f1f77bcf86cd799439011',
      createdBy: '507f1f77bcf86cd799439012',
      title: 'Invalid event',
      slug: 'invalid-event',
      startsAt: new Date('2026-01-02'),
      endsAt: new Date('2026-01-01'),
      capacity: 10,
    })
    await expect(event.validate()).rejects.toThrow('Event end must be after event start')
  })

  it('rejects ticket allocations over category capacity', async () => {
    const ticket = new TicketCategoryModel({
      eventId: '507f1f77bcf86cd799439011',
      name: 'General',
      slug: 'general',
      capacity: 10,
      allocatedCount: 11,
    })
    await expect(ticket.validate()).rejects.toThrow('Allocated count cannot exceed ticket capacity')
  })

  it('requires a unique registration identifier field and keeps answers embedded', () => {
    const registrationPath = RegistrationModel.schema.path('registrationId')
    expect(registrationPath.options.required).toBe(true)
    expect(registrationPath.options.unique).toBe(true)
    expect(RegistrationModel.schema.path('answers')).toBeDefined()
  })

  it('defines the primary query indexes', () => {
    const eventIndexes = EventModel.schema.indexes().map(([fields]) => Object.keys(fields).join(','))
    const registrationIndexes = RegistrationModel.schema.indexes().map(([fields]) => Object.keys(fields).join(','))
    expect(eventIndexes).toContain('organizationId,status,startsAt')
    expect(registrationIndexes).toContain('eventId,registeredAt')
    expect(registrationIndexes).toContain('eventId,participant.email')
  })
})
