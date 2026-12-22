import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import DeadlineList from '../DeadlineList.vue'
import { mockBackend, request } from './helpers'

// Das heutige Datum wird festgelegt, damit der Countdown immer gleich ist
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 22, 12))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('DeadlineList', () => {
  it.each([
    ['2026-12-21', 'vorbei', false],
    ['2026-12-22', 'heute!', true],
    ['2026-12-23', 'morgen!', true],
    ['2026-12-29', 'noch 7 Tage', true],
    ['2026-12-30', 'noch 8 Tage', false],
    ['2027-01-17', 'noch 26 Tage', false],
  ])('zeigt für %s den Text "%s"', async (dueDate, text, urgent) => {
    mockBackend([{ id: 1, title: 'Abgabe', dueDate }])
    const wrapper = mount(DeadlineList)
    await flushPromises()

    expect(wrapper.find('.badge').text()).toBe(text)
    expect(wrapper.find('li').classes().includes('urgent')).toBe(urgent)
  })

  it('schickt eine neue Abgabe per POST', async () => {
    const fetchMock = mockBackend()
    const wrapper = mount(DeadlineList)
    await wrapper.find('input').setValue('WebTech')
    await wrapper.find('input[type="date"]').setValue('2027-01-17')
    await wrapper.find('form').trigger('submit')

    const body = JSON.parse(request(fetchMock, 'POST')![1]!.body as string)
    expect(body).toEqual({ title: 'WebTech', dueDate: '2027-01-17' })
  })
})
