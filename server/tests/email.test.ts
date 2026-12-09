import { describe, expect, it } from 'vitest'
import { accountVerifiedTemplate, passwordResetOtpTemplate, registrationConfirmationTemplate, registrationUpdateTemplate, signupOtpTemplate } from '../src/services/email-templates.js'

describe('email templates', () => {
  it('renders signup OTP as both safe HTML and plain text', () => {
    const content = signupOtpTemplate('123456')
    expect(content.subject).toContain('Verify')
    expect(content.text).toContain('123456')
    expect(content.html).toContain('123456')
    expect(content.html).not.toContain('<script>')
  })

  it('renders password reset and account verification messages', () => {
    expect(passwordResetOtpTemplate('654321').text).toContain('654321')
    expect(accountVerifiedTemplate('Acme <Events>').html).toContain('Acme &lt;Events&gt;')
  })

  it('renders registration confirmation and updates without leaking markup into text', () => {
    const confirmation = registrationConfirmationTemplate({ participantName: 'Ada', eventTitle: 'Launch', registrationId: 'REG-1', startsAt: new Date('2026-01-01T10:00:00Z') })
    const update = registrationUpdateTemplate({ participantName: 'Ada', eventTitle: 'Launch', updateTitle: 'Venue updated', updateMessage: 'The venue is now Hall B.' })
    expect(confirmation.text).toContain('REG-1')
    expect(confirmation.html).toContain('Event Platform')
    expect(update.text).toContain('Hall B')
    expect(update.html).toContain('Venue updated')
  })
})
