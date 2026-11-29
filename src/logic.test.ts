import { describe, expect, it } from 'vitest'
import {
  addDays,
  addressed,
  formatPlan,
  daysShownUp,
  daysToGraduate,
  defaultBridgeSteps,
  displayText,
  pickMorning,
  promisesKept,
  statusFor,
  validateBackup,
  type Candidate,
} from './logic'

const r = (date: string, score: number, at = 0) => ({ date, score, at })

describe('statusFor', () => {
  const today = '2026-12-01'
  it('is unrated with no ratings', () => {
    expect(statusFor([], today)).toBe('unrated')
  })
  it('uses bridge mode below 4, including my 0s and 3.5s', () => {
    expect(statusFor([r(today, 0)], today)).toBe('bridge')
    expect(statusFor([r(today, 3.5)], today)).toBe('bridge')
  })
  it('is active from 4 to 7.x', () => {
    expect(statusFor([r(today, 4)], today)).toBe('active')
    expect(statusFor([r(today, 7.5)], today)).toBe('active')
  })
  it('uses the latest rating, not the highest', () => {
    expect(statusFor([r('2026-11-01', 9), r('2026-11-20', 2)], today)).toBe('bridge')
  })
  it('orders same-day ratings by time', () => {
    expect(statusFor([r(today, 2, 2), r(today, 6, 1)], today)).toBe('bridge')
  })
  it('stays active at 8+ until 60 days have passed', () => {
    expect(statusFor([r('2026-11-01', 8)], today)).toBe('active')
    expect(daysToGraduate([r('2026-11-01', 8)], today)).toBe(30)
  })
  it('graduates after 60 days at 8+', () => {
    const ratings = [r('2026-09-01', 8), r('2026-10-15', 9), r('2026-11-30', 8.5)]
    expect(statusFor(ratings, today)).toBe('graduated')
  })
  it('restarts the 60 days after a dip below 8', () => {
    const ratings = [r('2026-08-01', 9), r('2026-11-10', 6), r('2026-11-15', 8)]
    expect(statusFor(ratings, today)).toBe('active')
    expect(daysToGraduate(ratings, today)).toBe(44)
  })
})

describe('bridge steps', () => {
  it('keeps "I" capitalised and strips quotes and full stops', () => {
    expect(defaultBridgeSteps('"I\'m already enough as I am."')[0]).toBe(
      "I'm willing to consider that I'm already enough as I am.",
    )
  })
  it('lower-cases other first words', () => {
    expect(defaultBridgeSteps('Rejection is information.')[1]).toBe('I\'m learning that rejection is information.')
  })
  it('shows the current bridge step only in bridge mode', () => {
    const b = { text: 'I am enough.', bridgeSteps: ['Step one.', 'Step two.'], bridgeIndex: 1 }
    expect(displayText(b, 'bridge')).toEqual({ text: 'Step two.', isBridge: true })
    expect(displayText(b, 'active')).toEqual({ text: 'I am enough.', isBridge: false })
  })
  it('falls back to default steps when none are saved', () => {
    const b = { text: 'I am enough.', bridgeSteps: [], bridgeIndex: 0 }
    expect(displayText(b, 'bridge').text).toBe("I'm willing to consider that I am enough.")
  })
})

describe('pickMorning', () => {
  const c = (id: number, theme: Candidate['theme'], score: number | null, status: Candidate['status'] = 'active'): Candidate => ({
    id,
    theme,
    score,
    status,
  })
  const pool = [
    c(1, 'worth', 0, 'bridge'),
    c(2, 'social', 4.2),
    c(3, 'discipline', 5.5),
    c(4, 'love', 7),
    c(5, 'money', 6),
    c(6, 'identity', 5.7),
    c(7, 'social', 3.6, 'bridge'),
    c(8, 'discipline', 9, 'graduated'),
  ]
  it('picks at most 5, lowest scores first, never graduated', () => {
    expect(pickMorning(pool)).toEqual([1, 7, 2, 3, 6])
  })
  it('puts beliefs matching today first', () => {
    expect(pickMorning(pool, { tags: ['date'], max: 3 })).toEqual([4, 1, 7])
  })
  it('prefers beliefs not shown yesterday, but still keeps one root belief', () => {
    // 1 and 7 were shown yesterday, so 2, 3, 6 come first... then the only root belief (1) takes the last slot.
    expect(pickMorning(pool, { yesterdayIds: [1, 7], max: 3 })).toEqual([2, 3, 1])
  })
  it('prefers a root belief not shown yesterday for the swap', () => {
    expect(pickMorning([...pool, c(9, 'receiving', 6)], { yesterdayIds: [1, 7], max: 3 })).toEqual([2, 3, 9])
  })
  it('does not swap when a root belief is already picked', () => {
    expect(pickMorning(pool, { max: 2 })).toEqual([1, 7])
  })
  it('treats unrated beliefs as a middle score', () => {
    expect(pickMorning([c(1, 'social', 6), c(2, 'social', null), c(3, 'social', 4)], { max: 2 })).toEqual([3, 2])
  })
})

describe('streaks and promises', () => {
  const today = '2026-12-01'
  it('counts distinct days in the window and never resets', () => {
    const dates = [today, today, addDays(today, -1), addDays(today, -3), addDays(today, -10)]
    expect(daysShownUp(dates, today, 7)).toBe(3)
    expect(daysShownUp(dates, today, 30)).toBe(4)
  })
  it('counts promises kept this week, partly as half', () => {
    const plans = [
      { date: today, outcome: 'yes' as const },
      { date: addDays(today, -2), outcome: 'partly' as const },
      { date: addDays(today, -3), outcome: 'no' as const },
      { date: addDays(today, -8), outcome: 'yes' as const },
      { date: today },
    ]
    expect(promisesKept(plans, today)).toBe(1.5)
  })
})

describe('addressed', () => {
  it('uses my name when set', () => {
    expect(addressed('Alex', 'You can take your time.')).toBe('Alex, you can take your time.')
  })
  it('falls back to plain "You" without a name', () => {
    expect(addressed('  ', 'you can take your time.')).toBe('You can take your time.')
  })
})

describe('validateBackup', () => {
  const good = {
    app: 'affirm',
    version: 1,
    exportedAt: '2026-12-01T00:00:00Z',
    tables: { beliefs: [{ text: 'x' }], ratings: [], plans: [], evidence: [], checkins: [], settings: [] },
  }
  it('accepts a valid backup', () => expect(validateBackup(good)).toBeNull())
  it('rejects other files', () => {
    expect(validateBackup(null)).toMatch(/not a backup/)
    expect(validateBackup({ ...good, app: 'other' })).toMatch(/not an Affirm/)
    expect(validateBackup({ ...good, version: 99 })).toMatch(/newer/)
    expect(validateBackup({ ...good, tables: { ...good.tables, plans: undefined } })).toMatch(/missing "plans"/)
    expect(validateBackup({ ...good, tables: { ...good.tables, beliefs: [{}] } })).toMatch(/damaged/)
  })
})

describe('formatPlan', () => {
  it('builds a readable if-then sentence', () => {
    expect(formatPlan('I unlock my phone', 'Do my ONE planned thing first.')).toBe(
      "If I unlock my phone, then I'll do my ONE planned thing first.",
    )
  })
  it("doesn't double up words I already typed", () => {
    expect(formatPlan('If she offers to pay,', "then I say thank you")).toBe('If she offers to pay, then I say thank you.')
  })
})
